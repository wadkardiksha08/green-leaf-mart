import { useEffect, useState } from "react";
import { Leaf, Send, Sparkles } from "lucide-react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const QUICK_PROMPTS = [
  "How to prevent Potato Late Blight?",
  "Why are my Bell Pepper leaves yellowing?",
  "How often should I water potato plants?",
  "Organic tips to protect against fungal spots?",
];

function getOfflineReply(question) {
  const q = question.toLowerCase();
  if (q.includes("blight")) {
    return "For Potato Early/Late Blight: remove heavily infected lower leaves, avoid overhead watering, keep good spacing for airflow, and verify approved fungicide dosages (like Mancozeb 75% WP) on official CIBRC labels or with your local KVK before spraying. (Connect Flask + Claude API for full AI analysis.)";
  }
  if (q.includes("yellow")) {
    return "Yellowing leaves often indicate overwatering, poor drainage, or nitrogen/micronutrient imbalance. Check soil moisture 2 inches deep before watering and consider a balanced NPK foliar schedule after soil testing.";
  }
  if (q.includes("water")) {
    return "Water consistently at the soil base in the early morning so foliage stays dry. Avoid wetting leaves in the evening, which increases fungal and bacterial spot risk.";
  }
  if (q.includes("organic")) {
    return "Preventive organic care includes crop rotation, removing fallen diseased leaves, Trichoderma viride soil treatment, good sunlight/airflow, and regular inspection of leaf undersides.";
  }
  return "Thanks for asking! Once your Flask backend (/chat) with Claude API is running, I can answer using your exact plant health records and root-cause answers. For now, try one of the quick crop-care chips below.";
}

export default function Chat() {
  const { user } = useAuth();
  const [plants, setPlants] = useState([]);
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      message:
        "Hi! I'm Leafy, your plant health advisor. Ask me about Potato or Bell Pepper care, watering, or disease prevention.",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from("plants").select("id, name, health_score, status").eq("user_id", user.id),
      supabase
        .from("chat_messages")
        .select("sender, message")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true }),
    ]).then(([plantRes, chatRes]) => {
      setPlants(plantRes.data || []);
      if (chatRes.data && chatRes.data.length > 0) {
        setMessages(chatRes.data);
      }
    });
  }, [user]);

  async function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setInput("");
    setSending(true);
    setMessages((prev) => [...prev, { sender: "user", message: trimmed }]);

    if (user) {
      await supabase.from("chat_messages").insert({
        user_id: user.id,
        sender: "user",
        message: trimmed,
      });
    }

    let reply = "";
    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, plants }),
      });
      if (!res.ok) throw new Error("Backend offline");
      const data = await res.json();
      reply = data.reply || getOfflineReply(trimmed);
    } catch {
      reply = getOfflineReply(trimmed);
    }

    setMessages((prev) => [...prev, { sender: "ai", message: reply }]);
    if (user) {
      await supabase.from("chat_messages").insert({
        user_id: user.id,
        sender: "ai",
        message: reply,
      });
    }
    setSending(false);
  }

  return (
    <div className="container-fluid px-0">
      <div className="row g-4">
        {/* Chat Window */}
        <div className="col-lg-8">
          <div className="glm-card d-flex flex-column p-0 overflow-hidden" style={{ height: "72vh", minHeight: 460 }}>
            <div className="d-flex align-items-center gap-2 p-3 border-bottom bg-white">
              <span className="glm-sb-logo" style={{ width: 34, height: 34 }}>
                <Leaf size={18} />
              </span>
              <div>
                <div className="fw-bold small">Leafy — Plant Advisor AI</div>
                <div className="text-success" style={{ fontSize: "0.72rem" }}>● Ready</div>
              </div>
            </div>

            <div className="flex-grow-1 p-3 overflow-auto bg-light">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`d-flex mb-3 ${m.sender === "user" ? "justify-content-end" : "justify-content-start"}`}
                >
                  <div
                    className={`rounded-4 px-3 py-2 small shadow-sm ${
                      m.sender === "user" ? "bg-success text-white" : "bg-white text-dark border"
                    }`}
                    style={{ maxWidth: "78%", lineHeight: 1.55 }}
                  >
                    {m.message}
                  </div>
                </div>
              ))}
              {sending && <div className="small text-muted">Leafy is thinking...</div>}
            </div>

            <div className="p-3 border-top bg-white">
              <div className="d-flex flex-wrap gap-2 mb-2">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="btn btn-sm btn-outline-success rounded-pill"
                    style={{ fontSize: "0.74rem" }}
                    onClick={() => sendMessage(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(input);
                }}
                className="d-flex gap-2"
              >
                <input
                  className="form-control"
                  placeholder="Ask Leafy anything about your plants..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <button type="submit" className="btn btn-success px-3" disabled={sending}>
                  <Send size={16} />
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="col-lg-4 d-flex flex-column gap-3">
          <div className="glm-card">
            <h3 className="h6 fw-bold mb-3">Quick Plant Health</h3>
            {plants.length === 0 ? (
              <p className="small text-muted mb-0">Add plants on the Dashboard to see quick scores here.</p>
            ) : (
              plants.map((p) => (
                <div key={p.id} className="d-flex justify-content-between align-items-center py-2 border-bottom small">
                  <span>{p.name}</span>
                  <span className="fw-bold">{p.health_score}/100</span>
                </div>
              ))
            )}
          </div>

          <div
            className="rounded-4 p-4 text-white"
            style={{ background: "linear-gradient(135deg, #0d3222, #1b5e3f)" }}
          >
            <div className="small fw-bold mb-1 d-flex align-items-center gap-1">
              <Sparkles size={15} /> PRO TIP
            </div>
            <p className="small opacity-75 mb-0">
              Always verify pesticide dosages on official CIBRC labels or with your local KVK before spraying crops.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}