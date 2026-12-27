import Admin from "./pages/Admin";
import Forum from "./pages/Forum";
import Chat from "./pages/Chat";
import Diary from "./pages/Diary";
import Analytics from "./pages/Analytics";import Planner from "./pages/Planner";
import Orders from "./pages/Orders";
import { Routes, Route } from "react-router-dom";
import SidebarLayout from "./components/SidebarLayout";
import Dashboard from "./pages/Dashboard";
import Diagnosis from "./pages/Diagnosis";
import Shop from "./pages/Shop";
import Login from "./pages/Login";


function ComingSoon({ name }) {
  return (
    <div className="glm-card text-center py-5">
      <h2 className="h4 mb-2">{name}</h2>
      <p className="text-muted small mb-0">
        Connected table is ready in Supabase — we will build this page in the next step!
      </p>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<SidebarLayout title="Dashboard"><Dashboard /></SidebarLayout>} />
      <Route path="/diagnosis" element={<SidebarLayout title="AI Diagnosis"><Diagnosis /></SidebarLayout>} />
      <Route path="/shop" element={<SidebarLayout title="Shop"><Shop /></SidebarLayout>} />
      <Route path="/planner" element={<SidebarLayout title="Garden Planner"><Planner /></SidebarLayout>} />
      <Route path="/diary" element={<SidebarLayout title="Crop Diary"><Diary /></SidebarLayout>} />
      <Route path="/chat" element={<SidebarLayout title="AI Chat"><Chat /></SidebarLayout>} />
      <Route path="/forum" element={<SidebarLayout title="Forum"><Forum /></SidebarLayout>} />
      <Route path="/analytics" element={<SidebarLayout title="Analytics"><Analytics /></SidebarLayout>} />
      <Route path="/orders" element={<SidebarLayout title="Orders"><Orders /></SidebarLayout>} />
      <Route path="/admin" element={<SidebarLayout title="Admin Panel"><Admin /></SidebarLayout>} />
    </Routes>
  );
}