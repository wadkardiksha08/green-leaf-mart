import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

const categories = ["All", "Fungicides", "Bio-Pesticides", "Fertilizers"];

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState("All");
  const [cart, setCart] = useState([]);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    async function loadProducts() {
      const { data, error } = await supabase.from("products").select("*").order("id");
      if (error) {
        setStatusMsg({ type: "danger", text: `Could not load products: ${error.message}` });
      } else {
        setProducts(data || []);
      }
      setLoading(false);
    }
    loadProducts();
  }, []);

  function addToCart(item) {
    setCart((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        return prev.map((p) => (p.id === item.id ? { ...p, qty: p.qty + 1 } : p));
      }
      return [...prev, { ...item, qty: 1 }];
    });
  }

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = cart.reduce((sum, i) => sum + Number(i.price) * i.qty, 0);

  async function placeOrder() {
    setPlacing(true);
    setStatusMsg({ type: "", text: "" });

    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) {
      setStatusMsg({ type: "warning", text: "Please log in first to place a Cash on Delivery order." });
      setPlacing(false);
      return;
    }

    const { error } = await supabase.from("orders").insert({
      user_id: userData.user.id,
      items: cart.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
      total_amount: cartTotal,
      payment_method: "COD",
      status: "Pending",
    });

    if (error) {
      setStatusMsg({ type: "danger", text: error.message });
    } else {
      setCart([]);
      setStatusMsg({ type: "success", text: "Order placed (Cash on Delivery)! Saved to Supabase." });
    }
    setPlacing(false);
  }

  const visible = selected === "All" ? products : products.filter((i) => i.category === selected);

  return (
    <section className="glm-section">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <div className="glm-eyebrow mb-1">Agri Marketplace</div>
            <h1 className="display-6 mb-0">Crop Care &amp; Fertilizers</h1>
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className="glm-badge">
              Cart: {cartCount} · ₹{cartTotal}
            </span>
            {cartCount > 0 && (
              <button
                type="button"
                className="glm-btn-primary py-2 px-3"
                disabled={placing}
                onClick={placeOrder}
              >
                {placing ? "Ordering..." : "Place Order (COD)"}
              </button>
            )}
          </div>
        </div>

        {statusMsg.text && (
          <div className={`alert alert-${statusMsg.type} small py-2`} role="alert">
            {statusMsg.text}
          </div>
        )}

        <div className="d-flex flex-wrap gap-2 mb-4">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelected(cat)}
              className={selected === cat ? "glm-btn-primary py-2 px-3" : "glm-btn-outline py-2 px-3"}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-muted">Loading products from Supabase...</p>
        ) : (
          <div className="row g-4">
            {visible.map((item) => (
              <div className="col-sm-6 col-lg-4" key={item.id}>
                <div className="glm-card d-flex flex-column">
                  <span className="glm-chip glm-chip-green mb-3 align-self-start">{item.category}</span>
                  <h3 className="h5 mb-1">{item.name}</h3>
                  <p className="small text-muted mb-3">{item.target_crop}</p>
                  <div className="mt-auto d-flex justify-content-between align-items-center pt-3 border-top">
                    <div>
                      <span className="fw-bold fs-5">₹{item.price}</span>
                      <span className="small text-muted"> / {item.unit}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-success rounded-pill px-3"
                      onClick={() => addToCart(item)}
                    >
                      + Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}