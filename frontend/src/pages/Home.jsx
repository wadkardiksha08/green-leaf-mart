import { Link } from "react-router-dom";

const features = [
  {
    title: "Visual Disease Detection",
    desc: "Upload a leaf photo and identify supported Potato and Bell Pepper diseases using Mask R-CNN segmentation.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  {
    title: "Disease Severity %",
    desc: "Calculates infected pixel ratio across the leaf area so you know whether treatment needs urgent action.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-3 3" />
      </svg>
    ),
  },
  {
    title: "Verified Pesticide Doses",
    desc: "Safe per-litre proportions, spray intervals, and pre-harvest waiting periods backed by official CIBRC / KVK sources.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "Root-Cause & AI Chatbot",
    desc: "Answer 8 quick crop-care questions to uncover watering, soil, or humidity causes and get daily guidance.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    title: "Crop Diary & Care Plan",
    desc: "Track daily observations, spray schedules, and recovery progress across multiple plots or home pots.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect width="18" height="18" x="3" y="4" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </svg>
    ),
  },
  {
    title: "Smart Agri Marketplace",
    desc: "Browse recommended fungicides, bio-pesticides, and balanced NPK fertilizers matched to your diagnosis.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
      </svg>
    ),
  },
];

const products = [
  { name: "Mancozeb 75% WP", tag: "Fungicide", crop: "Potato Early/Late Blight", price: "₹340", unit: "500 g" },
  { name: "Copper Oxychloride 50% WP", tag: "Fungicide", crop: "Pepper Bacterial Spot", price: "₹420", unit: "500 g" },
  { name: "Trichoderma Viride Bio", tag: "Bio-Pesticide", crop: "Organic Root Protection", price: "₹280", unit: "1 kg" },
  { name: "NPK 19:19:19 Water Soluble", tag: "Fertilizer", crop: "Balanced Foliar Nutrition", price: "₹260", unit: "1 kg" },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="glm-hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <div className="glm-badge mb-4">
                <span className="glm-pulse" />
                AI Plant Health &amp; Recommendation System
              </div>

              <h1 className="glm-hero-title mb-3">
                Healthy Crops Start with an <span>Instant Diagnosis</span>
              </h1>

              <p className="glm-hero-sub mb-4">
                Upload a Potato or Bell Pepper leaf photo to estimate disease severity percentage,
                review verified treatment proportions, get a daily care routine, and order matched inputs.
              </p>

              <div className="d-flex flex-wrap gap-3 mb-5">
                <Link to="/diagnosis" className="glm-btn-primary">
                  Diagnose My Plant →
                </Link>
                <Link to="/shop" className="glm-btn-outline">
                  Explore Marketplace
                </Link>
              </div>

              <div className="row g-3 pt-2 border-top" style={{ maxWidth: 540 }}>
                <div className="col-4">
                  <div className="fs-3 fw-bold text-success">5 Classes</div>
                  <div className="small text-muted">Potato &amp; Pepper</div>
                </div>
                <div className="col-4">
                  <div className="fs-3 fw-bold text-success">Mask R-CNN</div>
                  <div className="small text-muted">Leaf Segmentation</div>
                </div>
                <div className="col-4">
                  <div className="fs-3 fw-bold text-success">Verified</div>
                  <div className="small text-muted">Dose References</div>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="glm-scan-card">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="small fw-bold text-uppercase text-muted">Sample Analysis Preview</span>
                  <span className="glm-chip glm-chip-amber">Moderate Severity</span>
                </div>

                <div className="glm-scan-visual mb-4">
                  <div className="glm-scan-line" />
                  <svg width="110" height="110" viewBox="0 0 24 24" fill="none" stroke="#b9f3cb" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" fill="rgba(134, 239, 172, 0.16)" />
                    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                    <circle cx="13" cy="9" r="1.4" fill="#f59e0b" stroke="none" />
                    <circle cx="16.2" cy="11.5" r="1.1" fill="#ef4444" stroke="none" />
                    <circle cx="10.8" cy="14" r="1.0" fill="#f59e0b" stroke="none" />
                  </svg>
                </div>

                <div className="d-flex justify-content-between align-items-baseline mb-1">
                  <h3 className="h5 mb-0">Potato Late Blight</h3>
                  <span className="fw-bold text-danger">18.4% infected</span>
                </div>
                <p className="small text-muted mb-2">
                  Diseased pixels divided by total segmented leaf pixels.
                </p>
                <div className="glm-severity-bar mb-3">
                  <div className="glm-severity-fill" style={{ width: "38%" }} />
                </div>

                <div className="p-3 rounded-3" style={{ background: "#f3f7f4" }}>
                  <div className="d-flex justify-content-between small mb-1">
                    <span className="text-muted">Suggested Dose</span>
                    <span className="fw-semibold">Per label / KVK verification</span>
                  </div>
                  <div className="d-flex justify-content-between small">
                    <span className="text-muted">Next Action</span>
                    <span className="fw-semibold text-success">Inspect underside &amp; isolate</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Classes */}
      <section className="py-4 bg-white border-bottom">
        <div className="container d-flex flex-wrap align-items-center justify-content-center gap-2">
          <span className="small fw-bold text-muted me-2">Supported Model Classes:</span>
          <span className="glm-chip glm-chip-amber">Potato Early Blight</span>
          <span className="glm-chip glm-chip-red">Potato Late Blight</span>
          <span className="glm-chip glm-chip-green">Potato Healthy</span>
          <span className="glm-chip glm-chip-red">Pepper Bacterial Spot</span>
          <span className="glm-chip glm-chip-green">Pepper Healthy</span>
        </div>
      </section>

      {/* How It Works */}
      <section className="glm-section">
        <div className="container">
          <div className="text-center mb-5">
            <div className="glm-eyebrow mb-2">How It Works</div>
            <h2 className="display-6 mb-2">From Leaf Photo to Action Plan</h2>
            <p className="text-muted mx-auto" style={{ maxWidth: 560 }}>
              A clear, three-step workflow designed for farmers, home gardeners, and agriculture students.
            </p>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="glm-card">
                <div className="glm-step-num">1</div>
                <h3 className="h4 mb-2">Upload a Clear Photo</h3>
                <p className="text-muted mb-0">
                  Capture a single leaf in good daylight against a plain background for reliable segmentation.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="glm-card">
                <div className="glm-step-num">2</div>
                <h3 className="h4 mb-2">Detect Disease &amp; Severity %</h3>
                <p className="text-muted mb-0">
                  The backend model identifies the condition and computes the percentage of affected leaf area.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="glm-card">
                <div className="glm-step-num">3</div>
                <h3 className="h4 mb-2">Treat &amp; Monitor Daily</h3>
                <p className="text-muted mb-0">
                  Follow verified dosage references, ask the AI assistant root-cause questions, and track recovery.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="glm-section glm-section-alt">
        <div className="container">
          <div className="text-center mb-5">
            <div className="glm-eyebrow mb-2">Platform Features</div>
            <h2 className="display-6 mb-2">Everything Your Crops Need in One Place</h2>
          </div>

          <div className="row g-4">
            {features.map((item) => (
              <div className="col-md-6 col-lg-4" key={item.title}>
                <div className="glm-card">
                  <div className="glm-icon-box">{item.icon}</div>
                  <h3 className="h5 mb-2">{item.title}</h3>
                  <p className="text-muted small mb-0" style={{ lineHeight: 1.65 }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Preview */}
      <section className="glm-section">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <div className="glm-eyebrow mb-2">Marketplace Preview</div>
              <h2 className="display-6 mb-0">Recommended Crop Care Products</h2>
            </div>
            <Link to="/shop" className="glm-btn-outline">View All Products →</Link>
          </div>

          <div className="row g-4">
            {products.map((p) => (
              <div className="col-sm-6 col-lg-3" key={p.name}>
                <div className="glm-card d-flex flex-column">
                  <div className="mb-3">
                    <span className="glm-chip glm-chip-green">{p.tag}</span>
                  </div>
                  <h3 className="h5 mb-1">{p.name}</h3>
                  <p className="small text-muted mb-3">{p.crop}</p>
                  <div className="mt-auto d-flex justify-content-between align-items-center pt-3 border-top">
                    <div>
                      <span className="fw-bold fs-5">{p.price}</span>
                      <span className="small text-muted"> / {p.unit}</span>
                    </div>
                    <Link to="/shop" className="btn btn-sm btn-success rounded-pill px-3">
                      View
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="small text-muted mt-3 mb-0">
            * Prices and listings shown are sample demo entries. Final recommendations and doses should be synced with verified CIBRC/KVK data in Supabase.
          </p>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="container pb-4">
        <div className="glm-cta-banner text-center">
          <h2 className="display-6 mb-3">Built for Farmers, Gardeners &amp; Agri Students</h2>
          <p className="opacity-75 mx-auto mb-4" style={{ maxWidth: 560 }}>
            Start by uploading a Potato or Bell Pepper leaf image or create your account to track your crop diary.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <Link to="/diagnosis" className="btn btn-light rounded-pill px-4 py-2 fw-semibold text-success">
              Start Diagnosis
            </Link>
            <Link to="/login" className="btn btn-outline-light rounded-pill px-4 py-2 fw-semibold">
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}