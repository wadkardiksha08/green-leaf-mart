import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Camera,
  ScanLine,
  AlertTriangle,
  CheckCircle2,
  Pill,
  ShoppingCart,
  MessageSquare,
  RotateCcw,
  Loader2,
  Info,
} from "lucide-react";
import { toast } from "react-toastify";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const DEMO_RESULTS = {
  potato: {
    crop: "Potato",
    disease: "Potato Early Blight",
    confidence: 87,
    severity_pct: 18.4,
    health_score: 62,
    healthy_indicators: [
      "Leaf stem structure appears intact",
      "Outer margins still show healthy green tissue",
    ],
    treatment_steps: [
      "Isolate affected foliage and remove heavily spotted lower leaves.",
      "Avoid overhead watering — water at the soil base in the morning.",
      "Check official CIBRC / KVK guidelines for Mancozeb 75% WP dosage per litre.",
      "Maintain good spacing and airflow between potato rows.",
      "Re-scan a leaf after 7 days to track recovery progress.",
    ],
  },
  pepper: {
    crop: "Bell Pepper",
    disease: "Pepper Bacterial Spot",
    confidence: 84,
    severity_pct: 22.1,
    health_score: 56,
    healthy_indicators: [
      "No severe wilting visible across main veins",
      "New apical growth remains green",
    ],
    treatment_steps: [
      "Remove and dispose of severely infected leaves (do not compost).",
      "Sanitize pruning tools after handling affected plants.",
      "Verify Copper Oxychloride 50% WP proportion from CIBRC label / KVK expert.",
      "Avoid working around wet plants to prevent bacterial spread.",
      "Log observations in your Crop Diary daily.",
    ],
  },
};

export default function Diagnosis() {
  const { user } = useAuth();
  const [crop, setCrop] = useState("potato");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [isDemo, setIsDemo] = useState(false);

  function handleFileSelect(selectedFile) {
    if (!selectedFile) return;
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setResult(null);
    setIsDemo(false);
  }

  function handleChange(e) {
    handleFileSelect(e.target.files?.[0]);
  }

  function handleDrop(e) {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files?.[0]);
  }

  async function handleAnalyze() {
    if (!file) {
      toast.warning("Please upload a leaf photo first.");
      return;
    }

    setScanning(true);
    setResult(null);
    setIsDemo(false);

    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("crop", crop);

      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Backend API not ready");
      const data = await response.json();
      setResult(data);

      if (user) {
        await supabase.from("diagnoses").insert({
          user_id: user.id,
          crop: data.crop || crop,
          disease: data.disease,
          severity_pct: data.severity_pct,
        });
      }
      toast.success("Analysis complete!");
    } catch {
      // Fallback preview when Flask backend isn't running yet
      await new Promise((resolve) => setTimeout(resolve, 1200));
      const fallback = crop === "pepper" ? DEMO_RESULTS.pepper : DEMO_RESULTS.potato;
      setResult(fallback);
      setIsDemo(true);
      toast.info("Flask backend not connected yet — showing UI preview.");
    } finally {
      setScanning(false);
    }
  }

  function handleReset() {
    setFile(null);
    setPreview(null);
    setResult(null);
    setIsDemo(false);
  }

  return (
    <div className="container-fluid px-0" style={{ maxWidth: 1050 }}>
      {/* Top Dark Green Banner */}
      <div
        className="rounded-4 p-4 p-md-5 text-white mb-4 shadow-sm"
        style={{ background: "linear-gradient(135deg, #0d3222 0%, #1b5e3f 100%)" }}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <div className="d-inline-flex align-items-center gap-2 small fw-semibold opacity-75 mb-1">
              <ScanLine size={16} /> MASK R-CNN LEAF SCANNER
            </div>
            <h2 className="h3 text-white mb-1">AI Plant Health Diagnosis</h2>
            <p className="small opacity-75 mb-0">
              Upload a Potato or Bell Pepper leaf photo to estimate disease &amp; severity percentage.
            </p>
          </div>

          <select
            className="form-select form-select-sm w-auto rounded-pill px-3"
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
          >
            <option value="potato">Potato</option>
            <option value="pepper">Bell Pepper (Capsicum)</option>
          </select>
        </div>

        {/* Upload / Drop Zone */}
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="d-flex flex-column align-items-center justify-content-center rounded-4 p-4 text-center"
          style={{
            border: "2px dashed rgba(255,255,255,0.35)",
            background: "rgba(255,255,255,0.06)",
            cursor: "pointer",
            minHeight: 200,
          }}
        >
          <input type="file" accept="image/*" className="d-none" onChange={handleChange} />

          {!preview ? (
            <>
              <div
                className="rounded-circle d-grid mb-3"
                style={{
                  width: 56,
                  height: 56,
                  placeItems: "center",
                  background: "rgba(255,255,255,0.12)",
                }}
              >
                <Camera size={26} />
              </div>
              <div className="fw-semibold mb-1">Click to upload or drag &amp; drop your leaf photo</div>
              <div className="small opacity-75">Supports JPG, PNG — clear daylight photo works best</div>
            </>
          ) : (
            <div className="text-center">
              <img
                src={preview}
                alt="Uploaded leaf"
                className="img-fluid rounded-3 shadow mb-2"
                style={{ maxHeight: 220, objectFit: "cover" }}
              />
              <div className="small opacity-75">{file?.name} (click to change photo)</div>
            </div>
          )}
        </label>

        {preview && !scanning && (
          <div className="d-flex flex-wrap justify-content-center gap-2 mt-4">
            <button
              type="button"
              className="btn btn-light text-success fw-semibold rounded-pill px-4"
              onClick={handleAnalyze}
            >
              <ScanLine size={16} className="me-1" /> Run Diagnosis
            </button>
            <button
              type="button"
              className="btn btn-outline-light rounded-pill px-3"
              onClick={handleReset}
            >
              <RotateCcw size={16} className="me-1" /> Clear
            </button>
          </div>
        )}
      </div>

      {/* Scanning Spinner */}
      {scanning && (
        <div className="glm-card text-center py-5 mb-4">
          <Loader2 size={36} className="text-success mb-3" style={{ animation: "spin 1s linear infinite" }} />
          <h3 className="h5 mb-1">Running Mask R-CNN model...</h3>
          <p className="text-muted small mb-0">Checking leaf segmentation and disease severity percentage.</p>
          <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Results Section */}
      {result && !scanning && (
        <>
          {isDemo && (
            <div className="alert alert-warning d-flex align-items-center gap-2 small rounded-3">
              <Info size={16} className="flex-shrink-0" />
              <span>
                <strong>Demo Preview Mode:</strong> Flask backend (<code>{API_URL}/predict</code>) is not
                running yet. Connect your trained Mask R-CNN model for real predictions.
              </span>
            </div>
          )}

          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="h5 mb-0">Scan Results — {result.crop}</h3>
            <span className="small text-muted">Scanned just now</span>
          </div>         
          {result.annotated_image && (
            <div className="glm-card mb-4">
              <h3 className="h6 fw-bold mb-3">Mask R-CNN Segmentation Overlay</h3>
              <div className="row g-3 text-center">
                <div className="col-md-6">
                  <img src={preview} alt="Original leaf" className="img-fluid rounded-3 border" style={{ maxHeight: 280 }} />
                  <div className="small text-muted mt-1">Original Leaf</div>
                </div>
                <div className="col-md-6">
                  <img src={result.annotated_image} alt="Segmented leaf" className="img-fluid rounded-3 border" style={{ maxHeight: 280 }} />
                  <div className="small text-muted mt-1">
                    Green = Leaf · Red = Detected Spots ({result.severity_pct}%)
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <div className="glm-card border-danger-subtle">
                <div className="d-flex align-items-center gap-2 text-danger fw-bold small mb-2">
                  <AlertTriangle size={16} /> Disease Detected
                </div>
                <div className="h5 fw-bold mb-1">{result.disease}</div>
                <div className="small text-muted mb-2">
                  Confidence: <strong>{result.confidence}%</strong> · Severity:{" "}
                  <strong className="text-danger">{result.severity_pct}%</strong>
                </div>
                <div className="glm-health-bar">
                  <div style={{ width: `${Math.min(100, result.severity_pct)}%`, background: "#c95b3b" }} />
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="glm-card border-success-subtle">
                <div className="d-flex align-items-center gap-2 text-success fw-bold small mb-2">
                  <CheckCircle2 size={16} /> Healthy Indicators
                </div>
                <ul className="small text-muted ps-3 mb-0" style={{ lineHeight: 1.8 }}>
                  {(result.healthy_indicators || []).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Treatment Plan */}
          <div className="glm-card mb-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Pill size={18} className="text-success" />
              <h3 className="h5 mb-0">Treatment Plan — {result.disease}</h3>
            </div>

            <div className="d-flex flex-column gap-2 mb-4">
              {(result.treatment_steps || []).map((step, idx) => (
                <div key={step} className="d-flex align-items-start gap-3">
                  <span
                    className="rounded-circle bg-success text-white fw-bold d-grid flex-shrink-0"
                    style={{ width: 26, height: 26, fontSize: "0.78rem", placeItems: "center" }}
                  >
                    {idx + 1}
                  </span>
                  <span className="small pt-1">{step}</span>
                </div>
              ))}
            </div>

            <Link to="/shop" className="glm-btn-primary w-100 mb-3">
              <ShoppingCart size={16} /> Order Recommended Products
            </Link>

            <div className="d-flex flex-wrap gap-2">
              <Link to="/chat" className="glm-btn-outline py-2 px-3 small">
                <MessageSquare size={15} /> Ask Plant Advisor AI
              </Link>
              <button type="button" className="glm-btn-outline py-2 px-3 small" onClick={handleReset}>
                <RotateCcw size={15} /> New Diagnosis
              </button>
            </div>
          </div>

          {/* Overall Health Score Card */}
          <div
            className="rounded-4 p-4 text-white text-center shadow-sm"
            style={{ background: "linear-gradient(135deg, #0d3222 0%, #1b5e3f 100%)" }}
          >
            <div className="small opacity-75 mb-1">Overall Plant Health Score</div>
            <div className="display-5 fw-bold mb-2">{result.health_score}/100</div>
            <div className="mx-auto rounded-pill overflow-hidden" style={{ maxWidth: 260, height: 8, background: "rgba(255,255,255,0.2)" }}>
              <div
                style={{
                  width: `${result.health_score}%`,
                  height: "100%",
                  background: result.health_score >= 75 ? "#4ade80" : result.health_score >= 50 ? "#f59e0b" : "#ef4444",
                }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}