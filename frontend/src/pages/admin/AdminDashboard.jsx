
import { useState, useEffect } from "react";
import "./Admin.css";
import AdminUsers from "./AdminUsers.jsx";
import AdminSalons from "./AdminSalons.jsx";
import AdminBookings from "./AdminBookings.jsx";
import AdminCategories from "./AdminCategories.jsx";
import AdminPayments from "./AdminPayments.jsx";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const navigation = [
  { name: "Dashboard", icon: "\u25A6" },
  { name: "Users", icon: "\u2659" },
  { name: "Salons", icon: "\u2702" },
  { name: "Bookings", icon: "\u25A3" },
  { name: "Categories", icon: "\u25A4" },
  { name: "Payments", icon: "\u20B9" },
];

const stats = [
  {
    title: "Total Users",
    key: "totalUsers",
    icon: "\u2659",
    color: "blue",
    description: "Registered customers and stylists",
  },
  {
    title: "Total Salons",
    key: "totalSalons",
    icon: "\u2702",
    color: "green",
    description: "Registered salons",
  },
  {
    title: "Total Bookings",
    key: "totalBookings",
    icon: "\u25A3",
    color: "orange",
    description: "All appointments",
  },
  {
    title: "Pending Approvals",
    key: "pendingApprovals",
    icon: "\u25F7",
    color: "purple",
    description: "Awaiting approval",
  },
];

const recentBookings = [
  {
    id: "BK001",
    customer: "Demo Customer 1",
    salon: "Style Studio",
    service: "Haircut",
    date: "19 Dec 2026",
    status: "Confirmed",
  },
  {
    id: "BK002",
    customer: "Demo Customer 2",
    salon: "Glow Salon",
    service: "Facial",
    date: "19 Dec 2026",
    status: "Requested",
  },
  {
    id: "BK003",
    customer: "Demo Customer 3",
    salon: "Urban Looks",
    service: "Hair Spa",
    date: "18 Dec 2026",
    status: "Completed",
  },
  {
    id: "BK004",
    customer: "Demo Customer 4",
    salon: "Beauty Lounge",
    service: "Manicure",
    date: "18 Dec 2026",
    status: "Cancelled",
  },
];

const pendingSalons = [
  {
    id: 1,
    name: "Elegance Salon",
    location: "Hyderabad",
    date: "19 Dec 2026",
  },
  {
    id: 2,
    name: "Blush Beauty Studio",
    location: "Secunderabad",
    date: "18 Dec 2026",
  },
  {
    id: 3,
    name: "The Style House",
    location: "Hyderabad",
    date: "17 Dec 2026",
  },
];

const bookingOverview = [
  { day: "Mon", count: 12 },
  { day: "Tue", count: 18 },
  { day: "Wed", count: 15 },
  { day: "Thu", count: 25 },
  { day: "Fri", count: 20 },
  { day: "Sat", count: 22 },
  { day: "Sun", count: 16 },
];

function AdminDashboard({ admin, token, onLogout }) {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Dashboard API states
  const [dashboardStats, setDashboardStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch protected dashboard statistics
  useEffect(() => {
    if (activePage !== "Dashboard" || !token) {
      return;
    }

    const controller = new AbortController();

    const fetchDashboardStats = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/api/admin/dashboard`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) {
          return;
        }

        if (
          response.status === 401 ||
          response.status === 403
        ) {
          onLogout();
          return;
        }

        if (!response.ok) {
          throw new Error(
            "Unable to fetch dashboard statistics."
          );
        }

        const data = await response.json();

        if (!data.stats || typeof data.stats !== "object") {
          throw new Error("Invalid dashboard response.");
        }

        if (!controller.signal.aborted) {
          setDashboardStats(data.stats);
          setUpdatedAt(data.updatedAt || null);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setDashboardStats(null);
          setUpdatedAt(null);

          setError(
            err.message === "Failed to fetch"
              ? "Unable to connect to the backend server."
              : err.message
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardStats();

    return () => controller.abort();
  }, [activePage, token, refreshKey, onLogout]);

  const selectPage = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  const refreshDashboard = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const getStatValue = (key) => {
    if (loading) {
      return "...";
    }

    if (error) {
      return "\u2014";
    }

    const stat = dashboardStats?.[key];

    if (
      !stat?.available ||
      typeof stat.count !== "number"
    ) {
      return "\u2014";
    }

    return stat.count.toLocaleString("en-IN");
  };

  const getStatDescription = (stat) => {
    if (loading) {
      return "Loading statistics...";
    }

    if (error) {
      return "Unable to load data";
    }

    const result = dashboardStats?.[stat.key];

    if (!result?.available) {
      return result?.reason || "Integration pending";
    }

    return stat.description;
  };

  return (
    <div className="admin-layout">

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="admin-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`admin-sidebar ${
          sidebarOpen ? "admin-sidebar-open" : ""
        }`}
      >
        <div className="admin-brand">
          <div className="admin-brand-icon">R</div>

          <div>
            <h2>Rent a Chair</h2>
            <p>ADMIN PANEL</p>
          </div>
        </div>

        <p className="admin-menu-label">MANAGEMENT</p>

        <nav className="admin-navigation">
          {navigation.map((item) => (
            <button
              key={item.name}
              type="button"
              className={`admin-nav-item ${
                activePage === item.name
                  ? "admin-nav-active"
                  : ""
              }`}
              onClick={() => selectPage(item.name)}
              aria-current={
                activePage === item.name ? "page" : undefined
              }
            >
              <span className="admin-nav-icon">
                {item.icon}
              </span>

              <span>{item.name}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-profile">
            <div className="admin-avatar">A</div>

            <div>
              <h4>{admin?.name || "Administrator"}</h4>
              <p>Platform Management</p>
            </div>
          </div>

          <button
            type="button"
            className="admin-logout"
            onClick={onLogout}
          >
            <span>{"\u21AA"}</span> Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        {/* TOP HEADER */}
        <header className="admin-header">
          <div className="admin-header-left">
            <button
              type="button"
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle navigation"
              aria-expanded={sidebarOpen}
            >
              {"\u2630"}
            </button>

            <div>
              <h2>{activePage}</h2>
              <p>Rent a Chair / Admin / {activePage}</p>
            </div>
          </div>

          <div className="admin-header-profile">
            <div className="admin-avatar">A</div>

            <div>
              <strong>{admin?.name || "Admin"}</strong>
              <p>Administrator</p>
            </div>
          </div>
        </header>

        <div className="admin-content">

          {/* DEVELOPMENT NOTICE */}
          <div className="admin-demo-notice">
            {activePage === "Dashboard"
              ? "Admin Dashboard - Statistics are fetched through the API. Customer, booking and approval integration is pending. Charts and lists below contain sample data."
              : activePage === "Users"
              ? "User Management - Supports stylist records. Customer integration is pending."
              : activePage === "Salons"
              ? "Salon Management - Supports registered salon records. Salon status, type and approval integration are pending."
              : activePage === "Bookings"
              ? "Booking Management - Protected Booking API is configured. Shared booking model and workflow integration are pending."
              : activePage === "Categories"
              ? "Category Management - Supports category and subcategory records. Adding, editing and deleting categories are pending."
              : activePage === "Payments"
              ? "Payment Management - Protected Payment API is configured. Shared payment model and transaction integration are pending."
              : "Admin Management Portal"}
          </div>

          {/* DASHBOARD PAGE */}
          {activePage === "Dashboard" ? (
            <>

              {/* WELCOME SECTION */}
              <section className="admin-welcome">
                <div>
                  <h1>Welcome, Admin!</h1>

                  <p>
                    Monitor and manage your salon platform
                    from one place.
                  </p>
                </div>

                <span className="admin-date">
                  {new Date().toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </section>

              {/* API CONNECTION STATUS */}
              <section
                className="admin-panel"
                style={{ marginBottom: "24px" }}
              >
                <div className="admin-panel-header">
                  <div>
                    <h3>Dashboard Statistics</h3>

                    <p role="status">
                      {loading
                        ? "Fetching dashboard statistics..."
                        : error
                        ? "Dashboard API unavailable"
                        : "Dashboard API connected"}
                    </p>

                    {!loading && !error && updatedAt && (
                      <p>
                        Last updated:{" "}
                        {new Date(updatedAt).toLocaleString(
                          "en-IN"
                        )}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    className="admin-outline-button"
                    onClick={refreshDashboard}
                    disabled={loading}
                  >
                    {loading ? "Loading..." : "Refresh"}
                  </button>
                </div>

                {error && (
                  <p
                    role="alert"
                    style={{
                      color: "#dc2626",
                      marginTop: "10px",
                    }}
                  >
                    {error}
                  </p>
                )}
              </section>

              {/* STATISTICS CARDS */}
              <section
                className="admin-stats-grid"
                aria-busy={loading}
              >
                {stats.map((stat) => (
                  <article
                    className="admin-stat-card"
                    key={stat.title}
                  >
                    <div className="admin-stat-top">
                      <span>{stat.title}</span>

                      <div
                        className={`admin-stat-icon ${stat.color}`}
                      >
                        {stat.icon}
                      </div>
                    </div>

                    <h2>{getStatValue(stat.key)}</h2>

                    <p>{getStatDescription(stat)}</p>
                  </article>
                ))}
              </section>

              {/* BOOKING OVERVIEW AND APPROVALS */}
              <section className="admin-overview-grid">

                {/* BOOKING CHART - SAMPLE DATA */}
                <article className="admin-panel">
                  <div className="admin-panel-header">
                    <div>
                      <h3>Booking Overview</h3>
                      <p>Weekly appointment activity</p>
                    </div>

                    <span className="admin-panel-tag">
                      Sample week
                    </span>
                  </div>

                  <div className="admin-chart">
                    {bookingOverview.map((item) => (
                      <div
                        className="admin-chart-column"
                        key={item.day}
                      >
                        <span className="admin-chart-value">
                          {item.count}
                        </span>

                        <div
                          className="admin-chart-bar"
                          style={{
                            height: `${item.count * 5}px`,
                          }}
                        />

                        <span className="admin-chart-day">
                          {item.day}
                        </span>
                      </div>
                    ))}
                  </div>
                </article>

                {/* SALON APPROVALS - SAMPLE DATA */}
                <article className="admin-panel">
                  <div className="admin-panel-header">
                    <div>
                      <h3>Pending Salon Approvals</h3>
                      <p>Sample salon applications</p>
                    </div>

                    <span className="admin-panel-tag">
                      Sample data
                    </span>
                  </div>

                  <div className="admin-approval-list">
                    {pendingSalons.map((salon) => (
                      <div
                        className="admin-approval-item"
                        key={salon.id}
                      >
                        <div className="admin-salon-icon">
                          {"\u2702"}
                        </div>

                        <div className="admin-approval-info">
                          <h4>{salon.name}</h4>
                          <p>{salon.location}</p>
                          <small>{salon.date}</small>
                        </div>

                        <span className="admin-status requested">
                          Pending
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="admin-primary-button"
                    onClick={() => selectPage("Salons")}
                  >
                    View Salon Management {"\u2192"}
                  </button>
                </article>
              </section>

              {/* RECENT BOOKINGS - SAMPLE DATA */}
              <section className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <h3>Recent Bookings</h3>
                    <p>Sample appointment records</p>
                  </div>

                  <button
                    type="button"
                    className="admin-outline-button"
                    onClick={() => selectPage("Bookings")}
                  >
                    View All
                  </button>
                </div>

                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Booking ID</th>
                        <th>Customer</th>
                        <th>Salon</th>
                        <th>Service</th>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentBookings.map((booking) => (
                        <tr key={booking.id}>
                          <td>{booking.id}</td>
                          <td>{booking.customer}</td>
                          <td>{booking.salon}</td>
                          <td>{booking.service}</td>
                          <td>{booking.date}</td>

                          <td>
                            <span
                              className={`admin-status ${booking.status.toLowerCase()}`}
                            >
                              {booking.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>

          /* USER MANAGEMENT PAGE */
          ) : activePage === "Users" ? (
            <AdminUsers token={token} onLogout={onLogout} />

          /* SALON MANAGEMENT PAGE */
          ) : activePage === "Salons" ? (
            <AdminSalons token={token} onLogout={onLogout} />

          /* BOOKING MANAGEMENT PAGE */
          ) : activePage === "Bookings" ? (
            <AdminBookings token={token} onLogout={onLogout} />

          /* CATEGORY MANAGEMENT PAGE */
          ) : activePage === "Categories" ? (
            <AdminCategories token={token} onLogout={onLogout} />

          /* PAYMENT MANAGEMENT PAGE */
          ) : activePage === "Payments" ? (
            <AdminPayments token={token} onLogout={onLogout} />

          /* UPCOMING MANAGEMENT PAGES */
          ) : (
            <section className="admin-placeholder">
              <div className="admin-placeholder-icon">
                {navigation.find(
                  (item) => item.name === activePage
                )?.icon}
              </div>

              <h1>{activePage} Management</h1>

              <p>
                This module will be implemented in the next
                development stages.
              </p>

              <button
                type="button"
                className="admin-primary-button"
                onClick={() => selectPage("Dashboard")}
              >
                Back to Dashboard
              </button>
            </section>
          )}

          {/* FOOTER */}
          <footer className="admin-footer">
            {"\u00A9"} {new Date().getFullYear()} Rent a Chair.
            Admin Management System.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
