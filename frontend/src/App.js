import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import GymHome from "@/pages/GymHome";
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminLayout from "@/pages/admin/AdminLayout";
import Dashboard from "@/pages/admin/Dashboard";
import SettingsPage from "@/pages/admin/SettingsPage";
import FacilitiesPage from "@/pages/admin/FacilitiesPage";
import ClassesPage from "@/pages/admin/ClassesPage";
import TrainersPage from "@/pages/admin/TrainersPage";
import TiersPage from "@/pages/admin/TiersPage";
import TestimonialsPage from "@/pages/admin/TestimonialsPage";
import MediaPage from "@/pages/admin/MediaPage";
import InquiriesPage from "@/pages/admin/InquiriesPage";
import UsersPage from "@/pages/admin/UsersPage";
import { AuthProvider } from "@/lib/auth";
import { Toaster } from "@/components/ui/sonner";

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<GymHome />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="facilities" element={<FacilitiesPage />} />
              <Route path="classes" element={<ClassesPage />} />
              <Route path="trainers" element={<TrainersPage />} />
              <Route path="tiers" element={<TiersPage />} />
              <Route path="testimonials" element={<TestimonialsPage />} />
              <Route path="media" element={<MediaPage />} />
              <Route path="inquiries" element={<InquiriesPage />} />
              <Route path="users" element={<UsersPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
      <Toaster
        theme="dark"
        position="top-right"
        toastOptions={{
          style: {
            background: "#141414",
            border: "1px solid #27272a",
            color: "#ffffff",
            borderRadius: "2px",
          },
        }}
      />
    </div>
  );
}

export default App;
