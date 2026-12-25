import { useState } from "react";
import Home from "./pages/customer/Home";
import AdminLogin from "./pages/admin/AdminLogin.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import "./App.css";
import "./index.css";

function App() {
  const [token, setToken] = useState(null);
  const [admin, setAdmin] = useState(null);

  const handleAdminLogin = (receivedToken, adminData) => {
    setToken(receivedToken);
    setAdmin(adminData);
  };

  const handleAdminLogout = () => {
    setToken(null);
    setAdmin(null);
  };

  const path = window.location.pathname;

  // Admin portal
  if (path === "/admin" || path.startsWith("/admin/")) {
    if (!token || !admin || admin.role !== "admin") {
      return (
        <AdminLogin onLogin={handleAdminLogin} />
      );
    }

    return (
      <AdminDashboard
        admin={admin}
        token={token}
        onLogout={handleAdminLogout}
      />
    );
  }

  // Existing customer website
  return <Home />;
}

export default App;
