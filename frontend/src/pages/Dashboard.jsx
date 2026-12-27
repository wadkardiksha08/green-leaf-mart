import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sprout, ShoppingBag, Package, IndianRupee, Plus, X } from "lucide-react";
import { toast } from "react-toastify";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return "Good Morning";
  if (hr < 17) return "Good Afternoon";
  return "Good Evening";
}

function HealthGauge({ value }) {
  const radius = 44;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (Math.min(100, Math.max(0, value)) / 100) * circ;
  return (
    <svg width="110" height="110" viewBox="0 0 110 110">
      <circle cx="55" cy="55" r={radius} fill="none" stroke="#e5eee8" strokeWidth="10" />
      <circle
        cx="55"
        cy="55"
        r={radius}
        fill="none"
        stroke="#1b5e3f"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform="rotate(-90 55 55)"
      />
      <text x="55" y="54" textAnchor="middle" fontSize="22" fontWeight="700" fill="#103224">
        {value}%
      </text>
      <text x="55" y="70" textAnchor="middle" fontSize="11" fill="#586c62">
        Overall
      </text>
    </svg>
  );
}

export default function Dashboard() {
  const { user, displayName } = useAuth();
  const { cart, cartCount, cartTotal, addToCart } = useCart();

  const [plants, setPlants] = useState([]);
  const [products, setProducts] = useState([]);
  const [ordersCount, setOrdersCount] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [showAdd, setShowAdd] = useState(false);
  const [newPlant, setNewPlant] = useState({ name: "", species: "", health_score: 82 });

  async function loadDashboard() {
    const { data: prodData } = await supabase.from("products").select("*").order("id").limit(6);
    setProducts(prodData || []);

    if (!user) return;

    const [{ data: plantData }, { data: orderData }] = await Promise.all([
      supabase.from("plants").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("orders").select("total_amount").eq("user_id", user.id),
    ]);

    setPlants(plantData || []);
    setOrdersCount((orderData || []).length);
    setTotalSpent((orderData || []).reduce((sum, o) => sum + Number(o.total_amount || 0), 0));
  }

  useEffect(() => {
    loadDashboard();
  }, [user]);

  async function handleAddPlant(e) {
    e.preventDefault();
    if (!user) {
      toast.warning("Please log in first to add your plants.");
      return;
    }
    const score = Number(newPlant.health_score);
    const status = score >= 75 ? "Healthy" : score >= 50 ? "Warning" : "Critical";

    const { error } = await supabase.from("plants").insert({
      user_id: user.id,
      name: newPlant.name,
      species: newPlant.species || "Crop",
      health_score: score,
      status,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success(`${newPlant.name} added!`);
      setNewPlant({ name: "", species: "", health_score: 82 });
      setShowAdd(false);
      loadDashboard();
    }
  }

  const avg = (key, fallback) =>
    plants.length === 0
      ? fallback
      : Math.round(plants.reduce((sum, p) => sum + Number(p[key] ?? fallback), 0) / plants.length);

  const overallScore = avg("health_score", 0);
  const bars = [
    { label: "Soil Health", value: avg("soil_pct", 0), color: "#1b5e3f" },
    { label: "Hydration", value: avg("hydration_pct", 0), color: "#2b7bb9" },
    { label: "Sunlight", value: avg("sunlight_pct", 0), color: "#d99b26" },
    { label: "Nutrients", value: avg("nutrients_pct", 0), color: "#c95b3b" },
  ];

  return (
    <div className="container-fluid px-0">
      {/* Greeting */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="h3 mb-1">{getGreeting()}, {displayName}</h2>
          <p className="text-muted small mb-0">
            {user
              ? "Here is your live crop and order summary from Supabase."
              : "Preview mode — sign in to save your own plants, diagnoses, and orders."}
          </p>
        </div>
        <div className="d-flex gap-2">
          {!user && (
            <Link to="/login" className="glm-btn-outline py-2 px-3">
              Sign In
            </Link>
          )}
          <button type="button" className="glm-btn-primary py-2 px-3" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> Add Plant
          </button>
        </div>
      </div>

      {/* Add Plant Modal */}
      {showAdd && (
        <div className="glm-card mb-4 border-success">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="h6 mb-0">Add a New Plant / Crop</h3>
            <button type="button" className="btn btn-sm btn-light" onClick={() => setShowAdd(false)}>
              <X size={16} />
            </button>
          </div>
          <form onSubmit={handleAddPlant} className="row g-3 align-items-end">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Plant Name</label>
              <input
                className="form-control"
                placeholder="e.g. Potato Plot A"
                value={newPlant.name}
                onChange={(e) => setNewPlant({ ...newPlant, name: e.target.value })}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Crop / Species</label>
              <input
                className="form-control"
                placeholder="e.g. Solanum tuberosum"
                value={newPlant.species}
                onChange={(e) => setNewPlant({ ...newPlant, species: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Health (0–100)</label>
              <input
                type="number"
                min="0"
                max="100"
                className="form-control"
                value={newPlant.health_score}
                onChange={(e) => setNewPlant({ ...newPlant, health_score: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-success w-100">Save</button>
            </div>
          </form>
        </div>
      )}

      {/* KPI Row */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3">
          <div className="glm-kpi">
            <div>
              <div className="glm-kpi-label">Total Plants</div>
              <div className="glm-kpi-value">{plants.length}</div>
              <div className="small text-success">Tracked plots</div>
            </div>
            <span className="glm-kpi-icon bg-success-subtle text-success"><Sprout size={20} /></span>
          </div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="glm-kpi">
            <div>
              <div className="glm-kpi-label">Total Products</div>
              <div className="glm-kpi-value">{products.length}</div>
              <div className="small text-muted">Available in Shop</div>
            </div>
            <span className="glm-kpi-icon bg-warning-subtle text-warning"><ShoppingBag size={20} /></span>
          </div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="glm-kpi">
            <div>
              <div className="glm-kpi-label">Total Orders</div>
              <div className="glm-kpi-value">{ordersCount}</div>
              <div className="small text-muted">Placed by you</div>
            </div>
            <span className="glm-kpi-icon bg-info-subtle text-info"><Package size={20} /></span>
          </div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="glm-kpi">
            <div>
              <div className="glm-kpi-label">Total Spent</div>
              <div className="glm-kpi-value">₹{totalSpent}</div>
              <div className="small text-muted">COD Orders</div>
            </div>
            <span className="glm-kpi-icon bg-success-subtle text-success"><IndianRupee size={20} /></span>
          </div>
        </div>
      </div>

      {/* Health Overview + My Plants */}
      <div className="row g-4 mb-4">
        <div className="col-lg-7">
          <div className="glm-card">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h5 mb-0">Garden Health Overview</h3>
              <Link to="/analytics" className="small text-success fw-semibold text-decoration-none">
                View Analytics →
              </Link>
            </div>
            <div className="row align-items-center g-3">
              <div className="col-sm-4 text-center">
                <HealthGauge value={overallScore} />
              </div>
              <div className="col-sm-8">
                {bars.map((b) => (
                  <div key={b.label} className="mb-3">
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="fw-semibold text-muted">{b.label}</span>
                      <span className="fw-bold">{b.value}%</span>
                    </div>
                    <div className="glm-health-bar">
                      <div style={{ width: `${b.value}%`, background: b.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="glm-card">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h5 mb-0">My Plants</h3>
              <Link to="/planner" className="small text-success fw-semibold text-decoration-none">
                Manage →
              </Link>
            </div>
            {plants.length === 0 ? (
              <div className="text-center py-4 text-muted small">
                No plants added yet. Click <strong>+ Add Plant</strong> above to start tracking your Potato or Bell Pepper plots!
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {plants.slice(0, 4).map((p) => (
                  <div key={p.id} className="d-flex align-items-center justify-content-between p-2 rounded-3 bg-light">
                    <div>
                      <div className="fw-semibold small">{p.name}</div>
                      <div className="text-muted" style={{ fontSize: "0.75rem" }}>{p.species}</div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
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
                      <span className="fw-bold small">{p.health_score}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recommended Products */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="h5 mb-0">Recommended for Your Plants</h3>
        <Link to="/shop" className="glm-btn-outline py-1 px-3 small">View All Products</Link>
      </div>
      <div className="row g-3">
        {products.slice(0, 3).map((item) => (
          <div className="col-md-4" key={item.id}>
            <div className="glm-card d-flex flex-column">
              <span className="glm-chip glm-chip-green mb-2 align-self-start">AI REC</span>
              <h4 className="h6 fw-bold mb-1">{item.name}</h4>
              <p className="small text-muted mb-3">{item.target_crop}</p>
              <div className="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
                <div>
                  <span className="fw-bold">₹{item.price}</span>
                  <span className="small text-muted"> / {item.unit}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-success rounded-pill px-3"
                  onClick={() => addToCart(item)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Cart Card */}
      {cartCount > 0 && (
        <div className="glm-cart-float">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <strong className="small">Cart ({cartCount})</strong>
            <Link to="/shop" className="small text-success fw-semibold text-decoration-none">
              View Cart →
            </Link>
          </div>
          {cart.slice(0, 2).map((i) => (
            <div key={i.id} className="small text-muted text-truncate">
              {i.name} × {i.qty} — ₹{Number(i.price) * i.qty}
            </div>
          ))}
          <div className="border-top mt-2 pt-1 fw-bold small">Total: ₹{cartTotal}</div>
        </div>
      )}
    </div>
  );
}