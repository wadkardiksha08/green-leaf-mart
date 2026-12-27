# Green Leaf Mart: Intelligent Plant Health & Product Recommendation System

A full-stack AI-powered plant health web application built with **React + Vite**, **Supabase**, **Python + Flask**, **PyTorch Mask R-CNN**, and **Three.js**.

## Key Features
- **AI Leaf Disease Diagnosis (`/diagnosis`):** Trained PyTorch **Mask R-CNN** model (`bacterial_spot`, `early_blight`, `late_blight`, `leaf`) with real pixel-based **Disease Severity %** and side-by-side green/red segmentation overlay.
- **Smart 2D / 3D Garden Planner (`/planner`):** Pre-built layouts for **Home & Balcony**, **Kitchen Garden**, **Office / Indoor**, **Flower Garden (20 flowers)**, and **Terrace / Rooftop** with:
  - Photorealistic 3D Concept Previews
  - Interactive 360° **Three.js** 3D Garden
  - Customizable 6×8 2D Grid + live Pune weather (Open-Meteo API) + care tasks
- **Dashboard & Analytics (`/`, `/analytics`):** Live Supabase KPIs, health gauges, `recharts` comparison charts, and Plant Performance Leaderboard.
- **Marketplace & Orders (`/shop`, `/orders`):** Filterable crop care catalog, Cart, and Cash on Delivery (COD) checkout saved in Supabase.
- **Crop Diary & Community Forum (`/diary`, `/forum`):** Daily care logs and grower Q&A threads.
- **AI Plant Advisor (`/chat`):** Powered by Flask + Claude API (with safe offline fallback).
- **Auth & Role-Based Admin (`/login`, `/admin`):** Supabase Auth with Row Level Security (RLS).

## Tech Stack
- **Frontend:** React, Vite, Bootstrap, Lucide Icons, Recharts, React Toastify, Three.js
- **Database & Auth:** Supabase (PostgreSQL + RLS)
- **Backend & AI:** Python, Flask, PyTorch (`torchvision` Mask R-CNN), Anthropic SDK

## Local Setup
### Frontend
```bash
cd frontend
npm install
# Create .env with VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, VITE_API_URL
npm run dev
```

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
pip install torch torchvision
# Place trained mask_rcnn_leaf.pth + labels.json in backend/model/
# Create .env with ANTHROPIC_API_KEY and PORT=5000
python app.py
```

> **Note:** `backend/model/mask_rcnn_leaf.pth` is excluded from Git because it exceeds GitHub's 100 MB file size limit. Always verify pesticide dosages against official CIBRC labels or local KVK guidance before field use.