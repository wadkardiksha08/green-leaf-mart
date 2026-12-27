import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Activity, ScanLine, Sprout, Package } from "lucide-react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";

export default function Analytics() {
  const { user } = useAuth();
  const [plants, setPlants] = useState([]);
  const [scanCount, setScanCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    Promise.all([
      supabase
        .from("plants")
        .select("*")
        .eq("user_id", user.id)
        .order("health_score", { ascending: false }),
      supabase.from("diagnoses").select("id").eq("user_id", user.id),
      supabase.from("orders").select("id").eq("user_id", user.id),
    ]).then(([plantRes, scanRes, orderRes]) => {
      setPlants(plantRes.data || []);
      setScanCount((scanRes.data || []).length);
      setOrderCount((orderRes.data || []).length);
    });
  }, [user]);

  const avgHealth =
    plants.length === 0
      ? 0
      : Math.round(plants.reduce((sum, p) => sum + Number(p.health_score || 0), 0) / plants.length);

  const chartData = plants.map((p) => ({
    name: p.name.length > 14 ? `${p.name.slice(0, 12)}…` : p.name,
    score: Number(p.health_score || 0),
  }));

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h2 className="h4 mb-1">Garden Analytics</h2>
        <p className="text-muted small mb-0">
          Track live crop health scores, AI scan counts, and your top-performing plants.
        </p>
      </div>

      {/* KPI Row */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3">
          <div className="glm-kpi">
            <div>
              <div className="glm-kpi-label">Avg Health</div>
              <div className="glm-kpi-value">{avgHealth}%</div>
            </div>
            <span className="glm-kpi-icon bg-success-subtle text-success"><Activity size={20} /></span>
          </div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="glm-kpi">
            <div>
              <div className="glm-kpi-label">Total Plants</div>
              <div className="glm-kpi-value">{plants.length}</div>
            </div>
            <span className="glm-kpi-icon bg-success-subtle text-success"><Sprout size={20} /></span>
          </div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="glm-kpi">
            <div>
              <div className="glm-kpi-label">Total AI Scans</div>
              <div className="glm-kpi-value">{scanCount}</div>
            </div>
            <span className="glm-kpi-icon bg-info-subtle text-info"><ScanLine size={20} /></span>
          </div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="glm-kpi">
            <div>
              <div className="glm-kpi-label">Total Orders</div>
              <div className="glm-kpi-value">{orderCount}</div>
            </div>
            <span className="glm-kpi-icon bg-warning-subtle text-warning"><Package size={20} /></span>
          </div>
        </div>
      </div>

      {/* Health Score Bar Chart */}
      <div className="glm-card mb-4">
        <h3 className="h6 fw-bold mb-3">Plant Health Score Comparison</h3>
        {chartData.length === 0 ? (
          <p className="small text-muted mb-0 py-4 text-center">
            {user
              ? "Add plants on the Dashboard to see live health charts here."
              : "Log in and add plants to view your analytics chart."}
          </p>
        ) : (
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5eee8" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="score" name="Health Score" fill="#1b5e3f" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Plant Performance Leaderboard */}
      <div className="glm-card">
        <h3 className="h6 fw-bold mb-3">Plant Performance Leaderboard</h3>
        {plants.length === 0 ? (
          <p className="small text-muted mb-0">No plants to rank yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0 small">
              <thead className="text-muted">
                <tr>
                  <th>#</th>
                  <th>Plant</th>
                  <th>Species</th>
                  <th style={{ width: 200 }}>Health Score</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {plants.map((p, idx) => (
                  <tr key={p.id}>
                    <td className="fw-bold">{idx + 1}</td>
                    <td className="fw-semibold">{p.name}</td>
                    <td className="text-muted">{p.species || "Crop"}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <span className="fw-bold" style={{ minWidth: 46 }}>{p.health_score}/100</span>
                        <div className="glm-health-bar flex-grow-1">
                          <div
                            style={{
                              width: `${p.health_score}%`,
                              background:
                                p.health_score >= 75
                                  ? "#2f9e5b"
                                  : p.health_score >= 50
                                  ? "#d99b26"
                                  : "#c95b3b",
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`glm-chip ${
                          p.status === "Healthy"
                            ? "glm-chip-green"
                            : p.status === "Warning"
                            ? "glm-chip-amber"
                            : "glm-chip-red"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}