import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import api from "../api";
import AdminStats from "../components/AdminStats";

const links = [
  { to: "/admin", text: "Dashboard", end: true },
  { to: "/admin/users", text: "Users" },
  { to: "/admin/salons", text: "Salons" },
  { to: "/admin/bookings", text: "Bookings" },
  { to: "/admin/payments", text: "Payments" },
  { to: "/admin/categories", text: "Categories" },
];

// The frame of every admin page: a menu on the left (on top on a phone) and the page next to it
function AdminLayout() {
  const [stats, setStats] = useState(null);
  const { pathname } = useLocation();
  const reload = () => api.get("/admin/stats").then((res) => setStats(res.data.data)).catch(() => {});

  useEffect(() => {
    reload();
  }, [pathname]);

  const section = pathname.split("/")[2];
  return (
    <div className="admin-layout">
      <nav className="admin-sidebar" aria-label="Admin menu">
        <p className="admin-title">Rent a Chair<small>{stats?.companyName || "ADMIN PANEL"}</small></p>
        {[...links, ...(stats?.isSuper ? [{ to: "/admin/companies", text: "Companies" }] : [])].map((link) => (
          <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => (isActive ? "active" : "")}>
            {link.text}
          </NavLink>
        ))}
      </nav>
      <main className="admin-main">
        {stats?.[section] && <AdminStats data={stats[section]} />}
        <Outlet context={{ stats, reload }} />
      </main>
    </div>
  );
}

export default AdminLayout;
