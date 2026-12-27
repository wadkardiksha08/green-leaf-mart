import { useEffect, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ScanLine,
  ShoppingBag,
  CalendarDays,
  BookOpen,
  MessageSquare,
  Users,
  BarChart3,
  Package,
  ShieldCheck,
  Bell,
  Search,
  LogOut,
  ShoppingCart,
  Leaf,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { supabase } from "../supabaseClient";

const menuItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/diagnosis", label: "AI Diagnosis", icon: ScanLine },
  { to: "/shop", label: "Shop", icon: ShoppingBag },
  { to: "/planner", label: "Garden Planner", icon: CalendarDays },
  { to: "/diary", label: "Crop Diary", icon: BookOpen },
  { to: "/chat", label: "AI Chat", icon: MessageSquare },
  { to: "/forum", label: "Forum", icon: Users },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/orders", label: "Orders", icon: Package },
];

export default function SidebarLayout({ title = "Dashboard", children }) {
  const { user, displayName, role, signOut } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(8)
      .then(({ data }) => setNotifications(data || []));
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  async function markAllRead() {
    if (!user) return;
    await supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  }

  function handleSearch(e) {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/shop?q=${encodeURIComponent(search.trim())}`);
    }
  }

  async function handleLogout() {
    await signOut();
    navigate("/login");
  }

  const initials = displayName.charAt(0).toUpperCase();

  return (
    <div className="glm-app">
      {mobileOpen && <div className="glm-backdrop" onClick={() => setMobileOpen(false)} />}

      <aside className={`glm-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="d-flex align-items-center justify-content-between mb-4 px-2">
          <Link to="/" className="d-flex align-items-center gap-2 text-white text-decoration-none">
            <img
  src="/logo.jpg"
  alt="Green Leaf Mart"
  style={{
    width: 44,
    height: 44,
    borderRadius: "50%",
    objectFit: "cover",
    border: "2px solid #d4a359",
    background: "#fff",
    flexShrink: 0,
  }}
/>
            <div>
              <div className="fw-bold lh-1" style={{ fontSize: "1.02rem" }}>Green Leaf Mart</div>
              <div className="opacity-50" style={{ fontSize: "0.62rem", letterSpacing: "0.08em" }}>
                PLANT INTELLIGENCE
              </div>
            </div>
          </Link>
          <button
            type="button"
            className="btn btn-sm text-white d-lg-none"
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="glm-sb-heading">MAIN MENU</div>
        <nav className="d-flex flex-column gap-1 flex-grow-1">
          {menuItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `glm-sb-link ${isActive ? "active" : ""}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}

          {role === "admin" && (
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `glm-sb-link ${isActive ? "active" : ""}`}
            >
              <ShieldCheck size={18} />
              <span>Admin Panel</span>
            </NavLink>
          )}
        </nav>

        <div className="glm-sb-user mt-3">
          <div className="glm-sb-avatar">{initials}</div>
          <div className="flex-grow-1 text-truncate">
            <div className="text-white fw-semibold small text-truncate">{displayName}</div>
            <div className="text-white-50 text-capitalize" style={{ fontSize: "0.72rem" }}>
              {role}
            </div>
          </div>
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="btn btn-sm text-white-50 p-1"
            >
              <LogOut size={16} />
            </button>
          ) : (
            <Link to="/login" className="btn btn-sm btn-success py-1 px-2" style={{ fontSize: "0.72rem" }}>
              Login
            </Link>
          )}
        </div>
      </aside>

      <div className="glm-main">
        <header className="glm-topbar">
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn btn-light btn-sm d-lg-none"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>
            <h1 className="h5 mb-0 fw-bold" style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}>
              {title}
            </h1>
          </div>

          <div className="d-flex align-items-center gap-2 gap-md-3">
            <form onSubmit={handleSearch} className="glm-search d-none d-md-flex">
              <Search size={15} className="text-muted" />
              <input
                type="text"
                placeholder="Search plants, products, symptoms"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </form>

            <Link to="/shop" className="glm-icon-btn position-relative" title="Cart">
              <ShoppingCart size={18} />
              {cartCount > 0 && <span className="glm-dot-badge">{cartCount}</span>}
            </Link>

            <div className="position-relative">
              <button
                type="button"
                className="glm-icon-btn position-relative"
                onClick={() => setBellOpen((o) => !o)}
                title="Notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && <span className="glm-dot-badge bg-warning text-dark">{unreadCount}</span>}
              </button>

              {bellOpen && (
                <div className="glm-notif-menu">
                  <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
                    <span className="fw-bold small">Notifications</span>
                    {notifications.length > 0 && (
                      <button type="button" className="btn btn-link btn-sm p-0 text-success" onClick={markAllRead}>
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="p-2" style={{ maxHeight: 260, overflowY: "auto" }}>
                    {notifications.length === 0 ? (
                      <div className="text-center text-muted small py-3">No notifications yet</div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2 rounded-2 mb-1 small ${!n.is_read ? "bg-success-subtle" : ""}`}
                        >
                          <div className="fw-semibold">{n.title}</div>
                          <div className="text-muted" style={{ fontSize: "0.78rem" }}>{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="glm-content">{children}</div>
      </div>
    </div>
  );
}