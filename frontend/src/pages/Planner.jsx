import { useEffect, useState } from "react";
import {
  CloudSun,
  Droplets,
  Wind,
  Plus,
  CheckCircle2,
  Trash2,
  Sparkles,
  RotateCcw,
  Save,
  Box,
  Grid,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "react-toastify";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";
import Garden3D from "../components/Garden3D";

const GRID_CELLS = Array.from({ length: 48 }, (_, i) => i);

const PLANT_CATALOG = {
  Vegetables: [
    { name: "Potato", emoji: "🥔", category: "Vegetables", tip: "Full sun · Moderate water" },
    { name: "Bell Pepper", emoji: "🫑", category: "Vegetables", tip: "6–8 hrs sun · Well-drained soil" },
    { name: "Tomato", emoji: "🍅", category: "Vegetables", tip: "Full sun · Stake stems early" },
    { name: "Chilli", emoji: "🌶️", category: "Vegetables", tip: "Warm sun · Avoid wet leaves" },
    { name: "Spinach", emoji: "🥬", category: "Vegetables", tip: "Partial sun · Harvest in 30 days" },
    { name: "Brinjal", emoji: "🍆", category: "Vegetables", tip: "Full sun · Regular compost" },
    { name: "Onion", emoji: "🧅", category: "Vegetables", tip: "Light watering · Loose soil" },
    { name: "Carrot", emoji: "🥕", category: "Vegetables", tip: "Deep loose soil · Cool weather" },
  ],
  Flowers: [
    { name: "Rose", emoji: "🌹", category: "Flowers", tip: "Morning sun · Prune faded blooms" },
    { name: "Marigold", emoji: "🌼", category: "Flowers", tip: "Great pest-repellent border" },
    { name: "Hibiscus", emoji: "🌺", category: "Flowers", tip: "Bright sun · Keep soil moist" },
    { name: "Jasmine", emoji: "🌸", category: "Flowers", tip: "Fragrant · Climb on trellis" },
    { name: "Sunflower", emoji: "🌻", category: "Flowers", tip: "Full sun · Deep watering" },
    { name: "Lavender", emoji: "💜", category: "Flowers", tip: "Low water · Sunny dry spot" },
    { name: "Petunia", emoji: "🌷", category: "Flowers", tip: "Ideal for hanging balcony pots" },
    { name: "Bougainvillea", emoji: "💐", category: "Flowers", tip: "Full sun · Thrives on less water" },
    { name: "Dahlia", emoji: "🌸", category: "Flowers", tip: "Bright sun · Rich well-drained soil" },
    { name: "Lily", emoji: "🤍", category: "Flowers", tip: "Partial sun · Keep soil slightly moist" },
    { name: "Tulip", emoji: "🌷", category: "Flowers", tip: "Cool bright spot · Moderate water" },
    { name: "Orchid", emoji: "🪻", category: "Flowers", tip: "Indirect light · Light misting" },
    { name: "Chrysanthemum", emoji: "🌼", category: "Flowers", tip: "Sunny spot · Pinch tips for blooms" },
    { name: "Gerbera", emoji: "🌺", category: "Flowers", tip: "Morning sun · Avoid wet center" },
    { name: "Zinnia", emoji: "🌻", category: "Flowers", tip: "Full sun · Attracts butterflies" },
    { name: "Sadabahar", emoji: "💗", category: "Flowers", tip: "All-season · Very hardy Indian flower" },
    { name: "Ixora", emoji: "❤️", category: "Flowers", tip: "Warm sun · Great garden hedge" },
    { name: "Champa", emoji: "🌼", category: "Flowers", tip: "Full sun · Fragrant courtyard tree" },
    { name: "Daisy", emoji: "🌼", category: "Flowers", tip: "Bright sun · Easy border flower" },
    { name: "Lotus", emoji: "🪷", category: "Flowers", tip: "Water bowl · 5–6 hrs direct sun" },
  ],
  "Office / Indoor": [
    { name: "Snake Plant", emoji: "🪴", category: "Office / Indoor", tip: "Low light · Water every 10–14 days" },
    { name: "Pothos", emoji: "🌿", category: "Office / Indoor", tip: "Indirect light · Easy desk vine" },
    { name: "Peace Lily", emoji: "🕊️", category: "Office / Indoor", tip: "Shade tolerant · Moist soil" },
    { name: "ZZ Plant", emoji: "🌱", category: "Office / Indoor", tip: "Hardy office plant · Low water" },
    { name: "Aloe Vera", emoji: "🌵", category: "Office / Indoor", tip: "Bright window · Water sparingly" },
    { name: "Jade Plant", emoji: "🍀", category: "Office / Indoor", tip: "Sunny desk · Great gift plant" },
    { name: "Spider Plant", emoji: "🌾", category: "Office / Indoor", tip: "Indirect light · Hanging pot" },
    { name: "Areca Palm", emoji: "🌴", category: "Office / Indoor", tip: "Bright corner · Humid air" },
  ],
  Herbs: [
    { name: "Coriander", emoji: "🌿", category: "Herbs", tip: "Cool light · Harvest outer leaves" },
    { name: "Mint", emoji: "🍃", category: "Herbs", tip: "Keep in its own pot (spreads fast)" },
    { name: "Tulsi (Basil)", emoji: "🪴", category: "Herbs", tip: "Morning sun · Pinch flower buds" },
    { name: "Lemongrass", emoji: "🌾", category: "Herbs", tip: "Sunny corner · Refreshing tea herb" },
    { name: "Curry Leaf", emoji: "🌿", category: "Herbs", tip: "Warm sun · Monthly compost" },
    { name: "Rosemary", emoji: "🌱", category: "Herbs", tip: "Bright light · Dry between waters" },
  ],
};

const SPACE_PLANS = [
  {
    id: "home",
    label: "🏠 Home & Balcony",
    title: "Home Front / Balcony Garden",
    badge: "Beginner Friendly",
    zoneLabel: "🏠 Your Home Entrance & Sunny Balcony Wall",
    pathLabel: "🚶 Main Stone Walkway · Place Tall Plants at Back, Flowers in Front",
    desc: "Balanced mix of fragrant flowers, herbs, and compact veggies framed around your home entrance.",
    layout: {
      0: "Champa", 1: "Hibiscus", 2: "Rose", 3: "Jasmine", 4: "Bougainvillea", 5: "Hibiscus", 6: "Champa", 7: "Tulsi (Basil)",
      8: "Bell Pepper", 9: "Bell Pepper", 10: "Tomato", 11: "Tomato", 12: "Coriander", 13: "Mint", 14: "Aloe Vera", 15: "Lemongrass",
      16: "Marigold", 17: "Petunia", 18: "Sadabahar", 19: "Daisy", 20: "Marigold", 21: "Petunia", 22: "Sadabahar", 23: "Zinnia",
    },
    tasks: [
      "Water home entrance pots lightly every morning",
      "Rotate flowering pots once a week for even sunlight",
      "Pinch Tulsi buds to keep leaves bushy",
    ],
  },
  {
    id: "kitchen",
    label: "🥕 Kitchen Garden",
    title: "Kitchen Vegetable Garden",
    badge: "High Yield",
    zoneLabel: "🍳 Kitchen Window & Backyard Wall",
    pathLabel: "🪴 Narrow Harvest Path · Herbs Nearest the Kitchen Door",
    desc: "Structured veggie layout with Potato, Bell Pepper, leafy greens, and pest-repelling marigolds.",
    layout: {
      0: "Potato", 1: "Potato", 2: "Potato", 3: "Marigold", 4: "Bell Pepper", 5: "Bell Pepper", 6: "Bell Pepper",
      8: "Potato", 9: "Potato", 10: "Potato", 11: "Marigold", 12: "Bell Pepper", 13: "Bell Pepper", 14: "Bell Pepper",
      16: "Tomato", 17: "Tomato", 18: "Brinjal", 19: "Brinjal", 20: "Chilli", 21: "Chilli", 22: "Coriander",
      24: "Spinach", 25: "Spinach", 26: "Carrot", 27: "Carrot", 28: "Onion", 29: "Onion", 30: "Mint",
    },
    tasks: [
      "Inspect potato & pepper lower leaves for spots twice a week",
      "Water at soil base — avoid wetting leaves in the evening",
      "Add vermicompost around tomato & brinjal every 15 days",
    ],
  },
  {
    id: "office",
    label: "🏢 Office / Indoor",
    title: "Office Desk & Indoor Plan",
    badge: "Low Maintenance",
    zoneLabel: "🏢 Office Glass Window & Conference Wall",
    pathLabel: "🪑 Desk & Walkway Zone · Low-Light Plants Toward Inside",
    desc: "Air-refreshing, low-light indoor plants arranged for desks, meeting rooms, and window ledges.",
    layout: {
      1: "Snake Plant", 2: "ZZ Plant", 3: "Pothos", 4: "Peace Lily", 5: "Orchid", 6: "Snake Plant",
      9: "Jade Plant", 10: "Aloe Vera", 11: "Spider Plant", 12: "Snake Plant", 13: "Peace Lily", 14: "Pothos",
      17: "Areca Palm", 18: "Pothos", 19: "Peace Lily", 20: "ZZ Plant", 21: "Jade Plant", 22: "Areca Palm",
    },
    tasks: [
      "Check top 2 inches of soil before watering (once a week)",
      "Wipe dust off indoor leaves with a damp cloth every 15 days",
      "Keep Aloe Vera & Jade Plant near a bright window",
    ],
  },
  {
    id: "flowers",
    label: "🌸 Flower Garden",
    title: "Colorful Flower Garden",
    badge: "20 Flowers",
    zoneLabel: "🌳 Wooden Garden Fence & Trellis Wall",
    pathLabel: "✨ Front Border Path · Tall Blooms Back, Low Flowers Front",
    desc: "Vibrant all-season flower layout combining tall background blooms with colorful front borders.",
    layout: {
      0: "Bougainvillea", 1: "Sunflower", 2: "Hibiscus", 3: "Champa", 4: "Ixora", 5: "Hibiscus", 6: "Sunflower", 7: "Bougainvillea",
      8: "Rose", 9: "Dahlia", 10: "Jasmine", 11: "Lily", 12: "Orchid", 13: "Lavender", 14: "Gerbera", 15: "Rose",
      16: "Chrysanthemum", 17: "Zinnia", 18: "Marigold", 19: "Lotus", 20: "Marigold", 21: "Zinnia", 22: "Chrysanthemum", 23: "Daisy",
      24: "Petunia", 25: "Sadabahar", 26: "Tulip", 27: "Daisy", 28: "Petunia", 29: "Sadabahar", 30: "Tulip", 31: "Daisy",
    },
    tasks: [
      "Deadhead faded Rose & Marigold blooms to encourage new flowers",
      "Water flowering beds early morning (6–8 AM)",
      "Apply balanced liquid nutrition every 2 weeks",
    ],
  },
  {
    id: "terrace",
    label: "🪴 Terrace / Rooftop",
    title: "Terrace Full-Sun Garden",
    badge: "Sunny Spaces",
    zoneLabel: "☀️ Rooftop Parapet Wall & Shade Pergola",
    pathLabel: "🧱 Terrace Walk Area · Windbreak Plants Along Outer Edge",
    desc: "Full-sun rooftop layout blending tall flowers, herbs, and productive vegetables in raised beds.",
    layout: {
      0: "Sunflower", 1: "Bougainvillea", 2: "Hibiscus", 3: "Curry Leaf", 4: "Lemongrass", 5: "Bougainvillea", 6: "Sunflower",
      8: "Potato", 9: "Potato", 10: "Bell Pepper", 11: "Bell Pepper", 12: "Tomato", 13: "Tomato", 14: "Brinjal",
      16: "Rose", 17: "Jasmine", 18: "Marigold", 19: "Tulsi (Basil)", 20: "Mint", 21: "Coriander", 22: "Spinach",
    },
    tasks: [
      "Check rooftop soil dryness daily during hot afternoons",
      "Add mulch around vegetable pots to retain moisture",
      "Use neem-based preventive spray only in early morning/evening",
    ],
  },
];

const ALL_PLANTS_MAP = Object.values(PLANT_CATALOG)
  .flat()
  .reduce((acc, p) => {
    acc[p.name] = p;
    return acc;
  }, {});

export default function Planner() {
  const { user } = useAuth();
  const storageKey = `glm_planner_layout_${user?.id || "guest"}`;

  const [grid, setGrid] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      return saved && Object.keys(saved).length > 0 ? saved : SPACE_PLANS[0].layout;
    } catch {
      return SPACE_PLANS[0].layout;
    }
  });
  const [selectedSpace, setSelectedSpace] = useState("home");
  const [viewMode, setViewMode] = useState("realistic"); // "realistic" | "interactive" | "2d"
  const [activeCategory, setActiveCategory] = useState("Flowers");
  const [selectedBrush, setSelectedBrush] = useState(PLANT_CATALOG.Flowers[0].name);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [savingPlan, setSavingPlan] = useState(false);
  const [weather, setWeather] = useState({ temp: "--", humidity: "--", wind: "--", tip: "Loading live weather..." });

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(grid));
  }, [grid, storageKey]);

  async function loadTasks() {
    if (!user) return;
    const { data } = await supabase
      .from("care_tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setTasks(data || []);
  }

  useEffect(() => {
    loadTasks();
  }, [user]);

  useEffect(() => {
    fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=18.5204&longitude=73.8567&current=temperature_2m,relative_humidity_2m,wind_speed_10m"
    )
      .then((res) => res.json())
      .then((data) => {
        const cur = data?.current;
        if (!cur) return;
        const hum = Math.round(cur.relative_humidity_2m);
        const temp = Math.round(cur.temperature_2m);
        setWeather({
          temp,
          humidity: hum,
          wind: Math.round(cur.wind_speed_10m),
          tip:
            hum > 75
              ? "High humidity today — check leaves for blight/fungal spots."
              : "Good conditions! Water plants at the soil base in the morning.",
        });
      })
      .catch(() => {
        setWeather({ temp: 25, humidity: 51, wind: 9, tip: "Water plants in the morning for best absorption." });
      });
  }, []);

  function handleCellClick(cellIndex) {
    setGrid((prev) => {
      const next = { ...prev };
      if (next[cellIndex] === selectedBrush) delete next[cellIndex];
      else next[cellIndex] = selectedBrush;
      return next;
    });
  }

  async function applyPreset(preset) {
    setSelectedSpace(preset.id);
    setGrid(preset.layout);
    toast.success(`Applied "${preset.title}"!`);

    if (user) {
      const existingTitles = new Set(tasks.map((t) => t.title));
      const newRows = preset.tasks
        .filter((t) => !existingTitles.has(t))
        .map((title) => ({ user_id: user.id, title }));

      if (newRows.length > 0) {
        await supabase.from("care_tasks").insert(newRows);
        loadTasks();
      }
    }
  }

  async function syncPlanToDashboard() {
    if (!user) {
      toast.warning("Please log in to save this plan to your Dashboard plants.");
      return;
    }
    const uniqueNames = [...new Set(Object.values(grid))];
    if (uniqueNames.length === 0) {
      toast.info("Pick a garden plan or place some plants first.");
      return;
    }

    setSavingPlan(true);
    const { data: existing } = await supabase.from("plants").select("name").eq("user_id", user.id);
    const existingNames = new Set((existing || []).map((p) => p.name.toLowerCase()));
    const toInsert = uniqueNames
      .filter((n) => !existingNames.has(n.toLowerCase()))
      .map((name) => ({
        user_id: user.id,
        name,
        species: ALL_PLANTS_MAP[name]?.category || "Garden Plant",
        health_score: 85,
        status: "Healthy",
      }));

    if (toInsert.length === 0) {
      toast.info("All plants in this grid are already in your Dashboard!");
    } else {
      const { error } = await supabase.from("plants").insert(toInsert);
      if (error) toast.error(error.message);
      else toast.success(`Added ${toInsert.length} plant(s) to your Dashboard!`);
    }
    setSavingPlan(false);
  }

  async function handleAddTask(e) {
    e.preventDefault();
    if (!user) {
      toast.warning("Please log in to save care tasks.");
      return;
    }
    if (!newTask.trim()) return;
    const { error } = await supabase.from("care_tasks").insert({ user_id: user.id, title: newTask.trim() });
    if (error) toast.error(error.message);
    else {
      setNewTask("");
      loadTasks();
    }
  }

  async function toggleTask(task) {
    await supabase.from("care_tasks").update({ completed: !task.completed }).eq("id", task.id);
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));
  }

  async function deleteTask(id) {
    await supabase.from("care_tasks").delete().eq("id", id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  const activeInfo = ALL_PLANTS_MAP[selectedBrush];
  const currentSpacePlan = SPACE_PLANS.find((p) => p.id === selectedSpace) || SPACE_PLANS[0];

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="h4 mb-1">Smart 3D Garden &amp; Space Planner</h2>
          <p className="text-muted small mb-0">
            Photorealistic 3D previews + live 360° interactive Three.js + customizable 2D planting grid!
          </p>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <button
            type="button"
            className="glm-btn-outline py-2 px-3 small"
            onClick={() => {
              setGrid({});
              toast.info("Grid cleared.");
            }}
          >
            <RotateCcw size={15} /> Clear
          </button>
          <button
            type="button"
            className="glm-btn-primary py-2 px-3 small"
            disabled={savingPlan}
            onClick={syncPlanToDashboard}
          >
            <Save size={15} /> {savingPlan ? "Saving..." : "Sync Plan to Dashboard"}
          </button>
        </div>
      </div>

      {/* Space Selector Buttons */}
      <div className="glm-card mb-4 p-3">
        <div className="small fw-bold text-success mb-2 d-flex align-items-center gap-1">
          <Sparkles size={14} /> I WANT A GARDEN PLAN FOR:
        </div>
        <div className="d-flex flex-wrap gap-2 mb-2">
          {SPACE_PLANS.map((plan) => (
            <button
              key={plan.id}
              type="button"
              onClick={() => applyPreset(plan)}
              className={`btn rounded-pill px-3 py-2 small fw-semibold ${
                selectedSpace === plan.id ? "btn-success" : "btn-outline-success"
              }`}
            >
              {plan.label}
            </button>
          ))}
        </div>
        <div className="small text-muted pt-2 border-top">
          <strong className="text-dark">{currentSpacePlan.title}</strong> ({currentSpacePlan.badge}) — {currentSpacePlan.desc}
        </div>
      </div>

      <div className="row g-4">
        {/* Left Column */}
        <div className="col-lg-8">
          {/* 3-Tab Viewer Card */}
          <div className="glm-card mb-3">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h3 className="h6 fw-bold mb-0">{currentSpacePlan.title}</h3>
                <span className="small text-muted">{Object.keys(grid).length} / 48 slots planted</span>
              </div>

              <div className="btn-group btn-group-sm" role="group">
                <button
                  type="button"
                  className={`btn ${viewMode === "realistic" ? "btn-success" : "btn-outline-success"}`}
                  onClick={() => setViewMode("realistic")}
                >
                  <ImageIcon size={14} className="me-1" /> Realistic 3D
                </button>
                <button
                  type="button"
                  className={`btn ${viewMode === "interactive" ? "btn-success" : "btn-outline-success"}`}
                  onClick={() => setViewMode("interactive")}
                >
                  <Box size={14} className="me-1" /> Interactive 3D
                </button>
                <button
                  type="button"
                  className={`btn ${viewMode === "2d" ? "btn-success" : "btn-outline-success"}`}
                  onClick={() => setViewMode("2d")}
                >
                  <Grid size={14} className="me-1" /> 2D Grid
                </button>
              </div>
            </div>

            {viewMode === "realistic" && (
              <div className="rounded-4 overflow-hidden border bg-white text-center">
                <img
                  src={`/plans/${currentSpacePlan.id}.jpg`}
                  alt={currentSpacePlan.title}
                  className="img-fluid w-100"
                  style={{ maxHeight: 450, objectFit: "cover" }}
                />
                <div className="px-3 py-2 small text-muted border-top">
                  Photorealistic 3D concept for <strong>{currentSpacePlan.title}</strong> · Switch to{" "}
                  <strong>Interactive 3D</strong> to drag 360° or <strong>2D Grid</strong> to customize!
                </div>
              </div>
            )}

            {viewMode === "interactive" && (
              <Garden3D grid={grid} plantsMap={ALL_PLANTS_MAP} spaceId={currentSpacePlan.id} />
            )}

            {viewMode === "2d" && (
              <div className="glm-planner-stage">
                <div className="glm-diorama-wrap">
                  <div className={`glm-space-backdrop glm-backdrop-${currentSpacePlan.id}`}>
                    <div>
                      <div className="fw-bold small">{currentSpacePlan.zoneLabel}</div>
                      <div style={{ fontSize: "0.7rem", opacity: 0.85 }}>
                        Back row: taller / climbing plants
                      </div>
                    </div>
                    <div className="glm-house-windows" aria-hidden="true">
                      <span className="glm-window" />
                      <span className="glm-door" />
                      <span className="glm-window" />
                    </div>
                  </div>

                  <div className="glm-planner-grid">
                    {GRID_CELLS.map((idx) => {
                      const name = grid[idx];
                      const info = name ? ALL_PLANTS_MAP[name] : null;
                      return (
                        <div
                          key={idx}
                          onClick={() => handleCellClick(idx)}
                          className={`glm-grid-cell ${name ? "planted" : ""}`}
                          title={
                            name
                              ? `${name} (${info?.tip || ""}) — click to remove`
                              : `Click to place ${selectedBrush}`
                          }
                        >
                          {name ? (
                            <>
                              <span style={{ fontSize: "1.15rem", lineHeight: 1 }}>{info?.emoji || "🌱"}</span>
                              <span className="fw-semibold text-truncate w-100 mt-1" style={{ fontSize: "0.62rem" }}>
                                {name}
                              </span>
                            </>
                          ) : (
                            <Plus size={14} className="opacity-50" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="glm-planner-pathway">{currentSpacePlan.pathLabel}</div>
                </div>
              </div>
            )}
          </div>

          {/* Plant Palette (20 Flowers + Veggies + Office + Herbs) */}
          <div className="glm-card p-3">
            <div className="d-flex flex-wrap gap-2 mb-3">
              {Object.keys(PLANT_CATALOG).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setSelectedBrush(PLANT_CATALOG[cat][0].name);
                  }}
                  className={`btn btn-sm rounded-pill px-3 ${
                    activeCategory === cat ? "btn-success" : "btn-outline-success"
                  }`}
                >
                  {cat} ({PLANT_CATALOG[cat].length})
                </button>
              ))}
            </div>

            <div className="d-flex flex-wrap gap-2">
              {PLANT_CATALOG[activeCategory].map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setSelectedBrush(item.name)}
                  className={`btn btn-sm rounded-3 border ${
                    selectedBrush === item.name
                      ? "bg-success-subtle border-success fw-semibold text-success"
                      : "bg-light"
                  }`}
                >
                  {item.emoji} {item.name}
                </button>
              ))}
            </div>

            {activeInfo && (
              <div className="small text-muted mt-2 pt-2 border-top">
                Brush: <strong>{activeInfo.emoji} {activeInfo.name}</strong> — {activeInfo.tip}. Switch to <strong>2D Grid</strong> to place/remove it, then view in <strong>Interactive 3D</strong>!
              </div>
            )}
          </div>
        </div>

        {/* Right: Live Weather + Care Tasks */}
        <div className="col-lg-4 d-flex flex-column gap-4">
          <div
            className="rounded-4 p-4 text-white shadow-sm"
            style={{ background: "linear-gradient(145deg, #0d3222, #1b5e3f)" }}
          >
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <div className="display-6 fw-bold lh-1">{weather.temp}°C</div>
                <div className="small opacity-75 mt-1">Pune · Live Weather</div>
              </div>
              <CloudSun size={36} className="text-warning" />
            </div>

            <div className="row g-2 mb-3">
              <div className="col-6">
                <div className="rounded-3 p-2" style={{ background: "rgba(255,255,255,0.1)" }}>
                  <div className="small opacity-75 d-flex align-items-center gap-1">
                    <Droplets size={13} /> Humidity
                  </div>
                  <div className="fw-bold">{weather.humidity}%</div>
                </div>
              </div>
              <div className="col-6">
                <div className="rounded-3 p-2" style={{ background: "rgba(255,255,255,0.1)" }}>
                  <div className="small opacity-75 d-flex align-items-center gap-1">
                    <Wind size={13} /> Wind
                  </div>
                  <div className="fw-bold">{weather.wind} km/h</div>
                </div>
              </div>
            </div>

            <div className="small opacity-90">{weather.tip}</div>
          </div>

          <div className="glm-card">
            <h3 className="h6 fw-bold mb-3">Today&apos;s Care Tasks</h3>

            <form onSubmit={handleAddTask} className="d-flex gap-2 mb-3">
              <input
                className="form-control form-control-sm"
                placeholder="e.g. Water balcony plants"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
              />
              <button type="submit" className="btn btn-sm btn-success px-3">Add</button>
            </form>

            {tasks.length === 0 ? (
              <div className="text-center text-muted small py-3">
                <CheckCircle2 size={24} className="text-success mb-1" />
                <div>Click a garden plan above to auto-load care tasks!</div>
              </div>
            ) : (
              <div className="d-flex flex-column gap-2" style={{ maxHeight: 280, overflowY: "auto" }}>
                {tasks.map((t) => (
                  <div key={t.id} className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3 bg-light">
                    <label className="d-flex align-items-center gap-2 small mb-0 flex-grow-1" style={{ cursor: "pointer" }}>
                      <input type="checkbox" checked={t.completed} onChange={() => toggleTask(t)} />
                      <span className={t.completed ? "text-decoration-line-through text-muted" : ""}>
                        {t.title}
                      </span>
                    </label>
                    <button
                      type="button"
                      className="btn btn-sm text-danger p-0"
                      onClick={() => deleteTask(t.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}