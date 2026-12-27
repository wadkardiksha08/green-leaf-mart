import { useEffect, useState } from "react";
import { BookOpen, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";

export default function Diary() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [crop, setCrop] = useState("Potato");
  const [actionTaken, setActionTaken] = useState("Observation");
  const [note, setNote] = useState("");

  async function loadEntries() {
    if (!user) {
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("crop_diary")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) toast.error(error.message);
    setEntries(data || []);
    setLoading(false);
  }

  useEffect(() => {
    loadEntries();
  }, [user]);

  async function handleAdd(e) {
    e.preventDefault();
    if (!user) {
      toast.warning("Please log in to save diary entries.");
      return;
    }
    if (!note.trim()) return;

    const { error } = await supabase.from("crop_diary").insert({
      user_id: user.id,
      crop,
      action_taken: actionTaken,
      note: note.trim(),
    });

    if (error) {
      toast.error(error.message);
    } else {
      setNote("");
      toast.success("Diary entry saved!");
      loadEntries();
    }
  }

  async function handleDelete(id) {
    const { error } = await supabase.from("crop_diary").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
    } else {
      setEntries((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h2 className="h4 mb-1">Crop Diary</h2>
        <p className="text-muted small mb-0">
          Log daily observations, watering, fertilizer applications, and recovery notes.
        </p>
      </div>

      {/* Add Entry Form */}
      <div className="glm-card mb-4">
        <h3 className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
          <Plus size={16} className="text-success" /> New Diary Entry
        </h3>
        <form onSubmit={handleAdd} className="row g-3">
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Crop</label>
            <select className="form-select" value={crop} onChange={(e) => setCrop(e.target.value)}>
              <option value="Potato">Potato</option>
              <option value="Bell Pepper">Bell Pepper (Capsicum)</option>
              <option value="Tomato">Tomato</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label small fw-semibold">Action Taken</label>
            <select
              className="form-select"
              value={actionTaken}
              onChange={(e) => setActionTaken(e.target.value)}
            >
              <option value="Observation">Observation</option>
              <option value="Watering">Watering</option>
              <option value="Fertilizer">Fertilizer</option>
              <option value="Spray / Treatment">Spray / Treatment</option>
              <option value="Pruning">Pruning</option>
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold">Notes</label>
            <div className="d-flex gap-2">
              <input
                className="form-control"
                placeholder="e.g. Lower leaves look healthier after pruning"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-success px-4">Save</button>
            </div>
          </div>
        </form>
      </div>

      {/* Entries List */}
      {loading ? (
        <p className="text-muted">Loading diary entries...</p>
      ) : entries.length === 0 ? (
        <div className="glm-card text-center py-5">
          <BookOpen size={36} className="text-muted mb-2" />
          <h3 className="h6 mb-1">No diary entries yet</h3>
          <p className="small text-muted mb-0">
            {user
              ? "Add your first daily crop observation above."
              : "Log in first to save and view your crop diary."}
          </p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {entries.map((entry) => (
            <div key={entry.id} className="glm-card">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div className="d-flex flex-wrap align-items-center gap-2">
                  <span className="glm-chip glm-chip-green">{entry.crop}</span>
                  <span className="glm-chip glm-chip-amber">{entry.action_taken}</span>
                  <span className="small text-muted">
                    {new Date(entry.created_at).toLocaleString()}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-sm text-danger p-1"
                  onClick={() => handleDelete(entry.id)}
                  title="Delete entry"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <p className="small mb-0">{entry.note}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}