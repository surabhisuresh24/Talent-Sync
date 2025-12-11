// src/Router.tsx
import { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import CareerPage from "./CareerPage";
import GalleryPage from "./components/GalleryPage"; // ✅ new import

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-gray-600">Loading...</div>
      </div>
    );
  }

  // ✅ Admin area
  if (currentPath.startsWith("/admin")) {
    if (!user) {
      return <AdminLogin />;
    }
    return <AdminDashboard />;
  }

  // ✅ Gallery area
  if (currentPath.startsWith("/gallery")) {
    let mode: "photos" | "videos" | undefined;

    if (currentPath.includes("/videos")) {
      mode = "videos";
    } else if (currentPath.includes("/photos")) {
      mode = "photos";
    }

    return <GalleryPage mode={mode} />;
  }

  // ✅ Default public career page
  return <CareerPage />;
}

export default function Router() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
