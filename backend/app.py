import base64
import io
import json
import os
import numpy as np
from PIL import Image
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://127.0.0.1:5173"])

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "").strip()
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model", "mask_rcnn_leaf.pth")
LABELS_PATH = os.path.join(BASE_DIR, "model", "labels.json")

DISEASE_INFO = {
    "early_blight": {
        "display": "Potato Early Blight",
        "crop": "Potato",
        "treatment_steps": [
            "Remove heavily spotted lower leaves and dispose of them away from the field.",
            "Avoid overhead watering — water at the soil base in the morning.",
            "Verify approved Mancozeb 75% WP dosage per litre from official CIBRC labels or local KVK.",
            "Maintain good row spacing and airflow to keep foliage dry.",
            "Re-scan a leaf after 7 days to track severity % recovery.",
        ],
        "healthy_indicators": [
            "Remaining leaf tissue can still photosynthesize normally",
            "Early detection helps slow spread to upper canopy",
        ],
    },
    "late_blight": {
        "display": "Potato Late Blight",
        "crop": "Potato",
        "treatment_steps": [
            "Isolate affected plants immediately to prevent rapid spread in cool/humid weather.",
            "Remove and bag severely blighted leaves (do not compost).",
            "Verify approved fungicide dosage from official CIBRC labels or local KVK before spraying.",
            "Avoid evening irrigation and improve field drainage/airflow.",
            "Monitor nearby potato plants daily in your Crop Diary.",
        ],
        "healthy_indicators": [
            "Uninfected green leaf area is highlighted in green for tracking",
            "Regular monitoring helps protect unaffected leaves",
        ],
    },
    "bacterial_spot": {
        "display": "Pepper Bacterial Spot",
        "crop": "Bell Pepper",
        "treatment_steps": [
            "Remove and safely dispose of severely infected leaves.",
            "Sanitize pruning tools after touching affected plants.",
            "Verify Copper Oxychloride 50% WP proportion from official CIBRC labels or KVK expert.",
            "Avoid working around wet foliage to stop bacterial spread.",
            "Log daily recovery notes in your Crop Diary.",
        ],
        "healthy_indicators": [
            "Unaffected green leaf tissue remains active",
            "Dry foliage and airflow reduce further bacterial spread",
        ],
    },
    "healthy": {
        "display": "Healthy Leaf",
        "crop": "Potato / Bell Pepper",
        "treatment_steps": [
            "No disease spots detected — continue regular watering at the soil base.",
            "Inspect leaf undersides weekly, especially during humid weather.",
            "Maintain balanced NPK nutrition and good sunlight/airflow.",
            "Log healthy baseline photos in your Crop Diary.",
        ],
        "healthy_indicators": [
            "Leaf surface looks uniform and clean",
            "No fungal or bacterial lesions detected above threshold",
        ],
    },
}

# Load Mask R-CNN model
model = None
label_names = {}
device = None
model_error = None

try:
    if os.path.exists(MODEL_PATH) and os.path.exists(LABELS_PATH):
        import torch
        import torchvision
        from torchvision.models.detection.faster_rcnn import FastRCNNPredictor
        from torchvision.models.detection.mask_rcnn import MaskRCNNPredictor

        with open(LABELS_PATH, "r", encoding="utf-8") as f:
            raw_labels = json.load(f)
        label_names = {int(k): v for k, v in raw_labels.items()}
        num_classes = len(label_names) + 1  # +1 for background

        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        loaded_model = torchvision.models.detection.maskrcnn_resnet50_fpn(weights=None)
        in_features = loaded_model.roi_heads.box_predictor.cls_score.in_features
        loaded_model.roi_heads.box_predictor = FastRCNNPredictor(in_features, num_classes)
        in_features_mask = loaded_model.roi_heads.mask_predictor.conv5_mask.in_channels
        loaded_model.roi_heads.mask_predictor = MaskRCNNPredictor(in_features_mask, 256, num_classes)

        state_dict = torch.load(MODEL_PATH, map_location=device)
        loaded_model.load_state_dict(state_dict)
        loaded_model.to(device)
        loaded_model.eval()
        model = loaded_model
        print(f"Mask R-CNN loaded on {device} with classes: {label_names}")
    else:
        model_error = "Model files not found in backend/model/."
except Exception as exc:
    model_error = str(exc)
    print(f"Could not load Mask R-CNN model: {exc}")


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "claude_configured": bool(ANTHROPIC_API_KEY and ANTHROPIC_API_KEY != "your_anthropic_api_key_here"),
        "model_loaded": model is not None,
        "classes": label_names,
        "model_error": model_error,
    })


@app.route("/predict", methods=["POST"])
def predict():
    if model is None:
        return jsonify({"error": model_error or "Mask R-CNN model is not loaded."}), 503

    if "image" not in request.files:
        return jsonify({"error": "No image file provided"}), 400

    try:
        import torch
        from torchvision.transforms import functional as TF

        file_bytes = request.files["image"].read()
        img = Image.open(io.BytesIO(file_bytes)).convert("RGB")
        # Resize to match training scale for consistent inference speed
        img = img.resize((512, 512))
        img_np = np.array(img)
        img_tensor = TF.to_tensor(img).to(device)

        with torch.no_grad():
            pred = model([img_tensor])[0]

        scores = pred["scores"].cpu().numpy()
        labels = pred["labels"].cpu().numpy()
        masks = pred["masks"].cpu().numpy()[:, 0, :, :] > 0.5

        leaf_mask = np.zeros(img_np.shape[:2], dtype=bool)
        disease_mask = np.zeros(img_np.shape[:2], dtype=bool)
        detected_diseases = {}

        for score, lbl, m in zip(scores, labels, masks):
            if score < 0.5:
                continue
            name = label_names.get(int(lbl), "").lower()
            if name == "leaf":
                leaf_mask |= m
            elif name:
                disease_mask |= m
                detected_diseases[name] = max(detected_diseases.get(name, 0.0), float(score))

        leaf_pixels = int(leaf_mask.sum())
        diseased_pixels = int((disease_mask & leaf_mask).sum()) if leaf_pixels > 0 else int(disease_mask.sum())
        severity_pct = round((diseased_pixels / leaf_pixels * 100), 2) if leaf_pixels > 0 else 0.0

        if detected_diseases:
            top_key = max(detected_diseases, key=detected_diseases.get)
            confidence = round(detected_diseases[top_key] * 100, 1)
        else:
            top_key = "healthy"
            confidence = 90.0

        info = DISEASE_INFO.get(top_key, DISEASE_INFO["healthy"])
        health_score = int(max(10, min(100, round(100 - severity_pct * 2.2)))) if top_key != "healthy" else 95

        # Create overlay image (green = leaf, red = disease spots)
        overlay = img_np.copy().astype(float)
        overlay[leaf_mask] = overlay[leaf_mask] * 0.75 + np.array([34, 197, 94]) * 0.25
        overlay[disease_mask] = overlay[disease_mask] * 0.45 + np.array([239, 68, 68]) * 0.55

        buf = io.BytesIO()
        Image.fromarray(overlay.astype(np.uint8)).save(buf, format="PNG")
        annotated_b64 = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("utf-8")

        return jsonify({
            "crop": info["crop"],
            "disease": info["display"],
            "disease_key": top_key,
            "confidence": confidence,
            "severity_pct": severity_pct,
            "health_score": health_score,
            "leaf_pixels": leaf_pixels,
            "diseased_pixels": diseased_pixels,
            "healthy_indicators": info["healthy_indicators"],
            "treatment_steps": info["treatment_steps"],
            "detected_scores": {k: round(v * 100, 1) for k, v in detected_diseases.items()},
            "annotated_image": annotated_b64,
        })
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    message = (data.get("message") or "").strip()
    plants = data.get("plants") or []

    if not message:
        return jsonify({"error": "Message is required"}), 400

    if not ANTHROPIC_API_KEY or ANTHROPIC_API_KEY == "your_anthropic_api_key_here":
        return jsonify({
            "reply": "Claude API key is not configured in backend/.env yet. Always verify pesticide dosages against official CIBRC labels or your local KVK."
        })

    try:
        from anthropic import Anthropic

        client = Anthropic(api_key=ANTHROPIC_API_KEY)
        plant_context = ", ".join(
            f"{p.get('name')} (score {p.get('health_score')}/100)" for p in plants
        ) or "none listed"

        response = client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=300,
            system=(
                "You are Leafy, a helpful plant health advisor for Potato and Bell Pepper crops. "
                "Give practical, concise care advice. NEVER invent chemical pesticide dosage numbers; "
                "always tell users to verify doses from official CIBRC labels or their local KVK. "
                f"User's plants: {plant_context}."
            ),
            messages=[{"role": "user", "content": message}],
        )
        return jsonify({"reply": response.content[0].text})
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    app.run(host="127.0.0.1", port=port, debug=True, use_reloader=False)