import { StrictMode, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";

import AdminLogin from "./pages/admin/AdminLogin.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function AdminApp() {
  const [token, setToken] = useState(null);
  const [admin, setAdmin] = useState(null);

  // Handle successful Admin login
  const handleLogin = (newToken, adminData) => {
    setToken(newToken);
    setAdmin(adminData);
  };

  // Handle Admin logout
  const handleLogout = () => {
    setToken(null);
    setAdmin(null);
  };

  // Periodically verify Admin authentication
  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    const verifySession = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/admin/auth/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          handleLogout();
          return;
        }

        const data = await response.json();

        if (
          data.admin?.role !== "admin" ||
          !data.admin?.isActive
        ) {
          handleLogout();
          return;
        }

        if (!controller.signal.aborted) {
          setAdmin(data.admin);
        }

      } catch (error) {
        if (error.name !== "AbortError") {
          handleLogout();
        }
      }
    };

    verifySession();

    const interval = setInterval(
      verifySession,
      60000
    );

    return () => {
      controller.abort();
      clearInterval(interval);
    };

  }, [token]);

  // Show login if Admin is not authenticated
  if (!token || !admin) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  // Show dashboard after successful login
  return (
    <AdminDashboard
      admin={admin}
      token={token}
      onLogout={handleLogout}
    />
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AdminApp />
  </StrictMode>
);