import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setOrders(data || []);
        setLoading(false);
      });
  }, [user]);

  return (
    <div className="container-fluid px-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="h4 mb-1">My Orders</h2>
          <p className="text-muted small mb-0">Track your Cash on Delivery orders stored in Supabase.</p>
        </div>
        <Link to="/shop" className="glm-btn-primary py-2 px-3">Browse Shop</Link>
      </div>

      {!user ? (
        <div className="glm-card text-center py-5">
          <p className="text-muted mb-3">Please sign in to view your orders.</p>
          <Link to="/login" className="glm-btn-primary py-2 px-4">Login</Link>
        </div>
      ) : loading ? (
        <p className="text-muted">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="glm-card text-center py-5">
          <Package size={36} className="text-muted mb-2" />
          <h3 className="h6 mb-1">No orders yet</h3>
          <p className="small text-muted mb-3">Add products from the Shop to place your first COD order.</p>
          <Link to="/shop" className="glm-btn-outline py-2 px-4">Go to Shop</Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {orders.map((order) => (
            <div className="glm-card" key={order.id}>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <span className="fw-bold me-2">Order #{order.id}</span>
                  <span className="small text-muted">
                    {new Date(order.created_at).toLocaleDateString()} · {order.payment_method}
                  </span>
                </div>
                <span className="glm-chip glm-chip-amber">{order.status}</span>
              </div>

              <div className="d-flex flex-column gap-1 mb-3">
                {(order.items || []).map((item, idx) => (
                  <div key={idx} className="d-flex justify-content-between small">
                    <span>{item.name} × {item.qty}</span>
                    <span className="fw-semibold">₹{Number(item.price) * item.qty}</span>
                  </div>
                ))}
              </div>

              <div className="border-top pt-2 d-flex justify-content-between fw-bold">
                <span>Total Amount</span>
                <span className="text-success">₹{order.total_amount}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}