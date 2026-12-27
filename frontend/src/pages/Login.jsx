import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function Login() {
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("farmer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, role },
          },
        });
        if (error) throw error;

        if (data.session && data.user) {
          await supabase.from("profiles").upsert({
            id: data.user.id,
            full_name: fullName,
            role,
          });
          setMessage({ type: "success", text: "Account created! Redirecting..." });
          setTimeout(() => navigate("/diagnosis"), 800);
        } else {
          setMessage({
            type: "success",
            text: "Account created! Please check your email inbox to confirm your account, then log in.",
          });
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        if (data.user) {
          const meta = data.user.user_metadata || {};
          await supabase.from("profiles").upsert({
            id: data.user.id,
            full_name: meta.full_name || "",
            role: meta.role || "farmer",
          });
        }

        setMessage({ type: "success", text: "Logged in! Redirecting..." });
        setTimeout(() => navigate("/diagnosis"), 600);
      }
    } catch (err) {
      setMessage({ type: "danger", text: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="glm-auth-wrap">
      <div className="container" style={{ maxWidth: 880 }}>
        <div className="glm-auth-card row g-0">
          <div className="col-md-5 glm-auth-side">
            <div>
              <span className="glm-chip bg-white text-success mb-3">Green Leaf Mart</span>
              <h2 className="h2 text-white mb-3">
                <img
  src="/logo.jpg"
  alt="Green Leaf Mart"
  className="mb-3 rounded-circle bg-white shadow"
  style={{ width: 96, height: 96, objectFit: "cover", border: "3px solid #d4a359" }}
/>
                {isSignup ? "Create Your Crop Care Account" : "Welcome Back"}
              </h2>
              <p className="small opacity-75 mb-0" style={{ lineHeight: 1.7 }}>
                Save diagnosis history, maintain a daily crop diary, place Cash on Delivery orders, and get role-tailored recommendations.
              </p>
            </div>
            <div className="small opacity-75 pt-4">
              Roles supported: Farmer · Home Gardener · BSc Agri Student
            </div>
          </div>

          <div className="col-md-7 p-4 p-lg-5">
            <div className="btn-group w-100 mb-4" role="group">
              <button
                type="button"
                className={`btn ${!isSignup ? "btn-success" : "btn-outline-success"}`}
                onClick={() => { setIsSignup(false); setMessage({ type: "", text: "" }); }}
              >
                Login
              </button>
              <button
                type="button"
                className={`btn ${isSignup ? "btn-success" : "btn-outline-success"}`}
                onClick={() => { setIsSignup(true); setMessage({ type: "", text: "" }); }}
              >
                Create Account
              </button>
            </div>

            {message.text && (
              <div className={`alert alert-${message.type} small py-2`} role="alert">
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {isSignup && (
                <>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Full Name</label>
                    <input
                      className="form-control rounded-3"
                      type="text"
                      placeholder="Enter your name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">I am a...</label>
                    <select
                      className="form-select rounded-3"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value="farmer">Farmer</option>
                      <option value="gardener">Home Gardener</option>
                      <option value="student">BSc Agri Student</option>
                    </select>
                  </div>
                </>
              )}

              <div className="mb-3">
                <label className="form-label small fw-semibold">Email</label>
                <input
                  className="form-control rounded-3"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold">Password</label>
                <input
                  className="form-control rounded-3"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>

              <button type="submit" className="glm-btn-primary w-100" disabled={loading}>
                {loading ? "Please wait..." : isSignup ? "Create Account" : "Login"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}