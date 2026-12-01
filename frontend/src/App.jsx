import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Upload from "./pages/Upload.jsx";
import Batch from "./pages/Batch.jsx";
import Editor from "./pages/Editor.jsx";
import Pricing from "./pages/Pricing.jsx";

export default function App() {
  return (
    <div className="min-h-dvh bg-slate-50 text-ink">
      <Navbar />
      <main id="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/batch" element={<Batch />} />
          <Route path="/editor" element={<Editor />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
