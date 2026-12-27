import { useEffect, useState } from "react";
import { ShieldCheck, Package, ShoppingBag } from "lucide-react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";

export default function Admin() {
  const { user, role } = useAuth();
  const [products, setProducts] = useState([]);
  const [pesticides, setPesticides] = useState([]);

  useEffect(() => {
    if (role !== "admin") return;
    Promise.all([
      supabase.from("products").select("*").order("id"),
      supabase.from("pesticides").select("*").order("id"),
    ]).then(([prodRes, pestRes]) => {
      setProducts(prodRes.data || []);
      setPesticides(pestRes.data || []);
    });
  }, [role]);

  if (!user || role !== "admin") {
    return (
      <div className="glm-card text-center py-5">
        <ShieldCheck size={38} className="text-muted mb-2" />
        <h2 className="h5 mb-2">Admin Access Required</h2>
        <p className="small text-muted mx-auto mb-0" style={{ maxWidth: 480 }}>
          Only accounts with <code>role = &apos;admin&apos;</code> in Supabase&apos;s <code>profiles</code>{" "}
          table can open this panel. (Never check admin access by phone number in React.)
        </p>
      </div>
    );
  }

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h2 className="h4 mb-1">Admin Panel</h2>
        <p className="text-muted small mb-0">
          Review catalog products and verified CIBRC / KVK pesticide dose entries.
        </p>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="glm-kpi">
            <div>
              <div className="glm-kpi-label">Catalog Products</div>
              <div className="glm-kpi-value">{products.length}</div>
            </div>
            <span className="glm-kpi-icon bg-success-subtle text-success"><ShoppingBag size={20} /></span>
          </div>
        </div>
        <div className="col-md-6">
          <div className="glm-kpi">
            <div>
              <div className="glm-kpi-label">Verified Pesticide Rows</div>
              <div className="glm-kpi-value">{pesticides.length}</div>
            </div>
            <span className="glm-kpi-icon bg-info-subtle text-info"><Package size={20} /></span>
          </div>
        </div>
      </div>

      <div className="glm-card">
        <h3 className="h6 fw-bold mb-3">Products Catalog</h3>
        <div className="table-responsive">
          <table className="table small align-middle mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Category</th>
                <th>Target Crop</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td className="fw-semibold">{p.name}</td>
                  <td>{p.category}</td>
                  <td className="text-muted">{p.target_crop}</td>
                  <td>₹{p.price} / {p.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}