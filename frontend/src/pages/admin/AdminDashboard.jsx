import { useState } from "react";
import "./Admin.css";
import AdminUsers from "./AdminUsers.jsx";
import AdminSalons from "./AdminSalons.jsx";
import AdminBookings from "./AdminBookings.jsx";
import AdminCategories from "./AdminCategories.jsx";
import AdminPayments from "./AdminPayments.jsx";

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
    value: 240,
    icon: "\u2659",
    color: "blue",
    description: "Registered users",
  },
  {
    title: "Total Salons",
    value: 36,
    icon: "\u2702",
    color: "green",
    description: "Registered salons",
  },
  {
    title: "Total Bookings",
    value: 128,
    icon: "\u25A3",
    color: "orange",
    description: "All appointments",
  },
  {
    title: "Pending Approvals",
    value: 8,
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

function AdminDashboard() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const selectPage = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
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
              <h4>Administrator</h4>
              <p>Platform Management</p>
            </div>
          </div>

          <button
            type="button"
            className="admin-logout"
            disabled
            title="Available after admin authentication integration"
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
              <strong>Admin</strong>
              <p>Administrator</p>
            </div>
          </div>
        </header>

        <div className="admin-content">

          {/* DEVELOPMENT NOTICE */}
          <div className="admin-demo-notice">
            Development Preview - Sample data only.
            Backend integration is pending.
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

              {/* STATISTICS CARDS */}
              <section className="admin-stats-grid">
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

                    <h2>{stat.value}</h2>
                    <p>{stat.description}</p>
                  </article>
                ))}
              </section>

              {/* BOOKING OVERVIEW AND APPROVALS */}
              <section className="admin-overview-grid">

                {/* BOOKING CHART */}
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

                {/* SALON APPROVALS */}
                <article className="admin-panel">
                  <div className="admin-panel-header">
                    <div>
                      <h3>Pending Salon Approvals</h3>
                      <p>Recently submitted applications</p>
                    </div>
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

              {/* RECENT BOOKINGS */}
              <section className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <h3>Recent Bookings</h3>
                    <p>Latest appointments on the platform</p>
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
            <AdminUsers />

          ) : activePage === "Salons" ? (
            <AdminSalons />

          ) : activePage === "Bookings" ? (
            <AdminBookings />

          ) : activePage === "Categories" ? (
            <AdminCategories />

          ) : activePage === "Payments" ? (
            <AdminPayments />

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



