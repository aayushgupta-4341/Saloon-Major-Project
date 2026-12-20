import { useState } from "react";
import "./Admin.css";

// Temporary sample data for UI development
const sampleUsers = [
  {
    id: "USR001",
    name: "Demo Customer One",
    mobile: "90000XXXXX",
    role: "Customer",
    location: "Hyderabad",
    joined: "17 Dec 2026",
    status: "Active",
  },
  {
    id: "USR002",
    name: "Demo Customer Two",
    mobile: "91000XXXXX",
    role: "Customer",
    location: "Secunderabad",
    joined: "18 Dec 2026",
    status: "Active",
  },
  {
    id: "USR003",
    name: "Demo Stylist One",
    mobile: "92000XXXXX",
    role: "Stylist",
    location: "Kukatpally",
    joined: "18 Dec 2026",
    status: "Active",
  },
  {
    id: "USR004",
    name: "Demo Salon Owner",
    mobile: "93000XXXXX",
    role: "Salon Owner",
    location: "Madhapur",
    joined: "19 Dec 2026",
    status: "Active",
  },
  {
    id: "USR005",
    name: "Demo Customer Three",
    mobile: "94000XXXXX",
    role: "Customer",
    location: "Gachibowli",
    joined: "19 Dec 2026",
    status: "Inactive",
  },
  {
    id: "USR006",
    name: "Demo Stylist Two",
    mobile: "95000XXXXX",
    role: "Stylist",
    location: "Ameerpet",
    joined: "20 Dec 2026",
    status: "Inactive",
  },
];

function AdminUsers() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);

  // Calculate user statistics
  const totalUsers = sampleUsers.length;

  const activeUsers = sampleUsers.filter(
    (user) => user.status === "Active"
  ).length;

  const inactiveUsers = sampleUsers.filter(
    (user) => user.status === "Inactive"
  ).length;

  const totalCustomers = sampleUsers.filter(
    (user) => user.role === "Customer"
  ).length;

  // Search and filter users
  const filteredUsers = sampleUsers.filter((user) => {
    const searchValue = search.trim().toLowerCase();

    const matchesSearch =
      user.name.toLowerCase().includes(searchValue) ||
      user.mobile.includes(searchValue) ||
      user.id.toLowerCase().includes(searchValue);

    const matchesRole =
      roleFilter === "All" || user.role === roleFilter;

    const matchesStatus =
      statusFilter === "All" ||
      user.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const userStats = [
    {
      title: "Total Users",
      value: totalUsers,
      icon: "♙",
      color: "blue",
      description: "All registered users",
    },
    {
      title: "Active Users",
      value: activeUsers,
      icon: "✓",
      color: "green",
      description: "Active accounts",
    },
    {
      title: "Inactive Users",
      value: inactiveUsers,
      icon: "◷",
      color: "orange",
      description: "Inactive accounts",
    },
    {
      title: "Total Customers",
      value: totalCustomers,
      icon: "♙",
      color: "purple",
      description: "Registered customers",
    },
  ];

  const resetFilters = () => {
    setSearch("");
    setRoleFilter("All");
    setStatusFilter("All");
  };

  return (
    <div className="admin-users-page">

      {/* PAGE HEADING */}
      <section className="admin-welcome">
        <div>
          <h1>User Management</h1>
          <p>
            View, search and monitor registered users
            across the platform.
          </p>
        </div>
      </section>

      {/* USER STATISTICS */}
      <section className="admin-stats-grid">
        {userStats.map((stat) => (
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

      {/* USER MANAGEMENT TABLE */}
      <section className="admin-panel">

        <div className="admin-panel-header">
          <div>
            <h3>Registered Users</h3>
            <p>
              Manage and monitor platform user information
            </p>
          </div>

          <span className="admin-panel-tag">
            {filteredUsers.length} users
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="admin-filter-bar">

          <div className="admin-search-field">
            <label htmlFor="admin-user-search">
              Search Users
            </label>

            <input
              id="admin-user-search"
              type="search"
              placeholder="Search name, mobile or user ID..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <div className="admin-filter-field">
            <label htmlFor="admin-role-filter">
              User Role
            </label>

            <select
              id="admin-role-filter"
              value={roleFilter}
              onChange={(event) =>
                setRoleFilter(event.target.value)
              }
            >
              <option value="All">All Roles</option>
              <option value="Customer">Customer</option>
              <option value="Stylist">Stylist</option>
              <option value="Salon Owner">
                Salon Owner
              </option>
            </select>
          </div>

          <div className="admin-filter-field">
            <label htmlFor="admin-status-filter">
              Account Status
            </label>

            <select
              id="admin-status-filter"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <button
            type="button"
            className="admin-outline-button"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </div>

        {/* USERS TABLE */}
        <div className="admin-table-wrapper">
          <table className="admin-table admin-users-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>User Name</th>
                <th>Mobile Number</th>
                <th>Role</th>
                <th>Location</th>
                <th>Joined Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.id}</td>

                    <td>
                      <div className="admin-user-name">
                        <div className="admin-user-avatar">
                          {user.name.charAt(0)}
                        </div>

                        <span>{user.name}</span>
                      </div>
                    </td>

                    <td>{user.mobile}</td>

                    <td>
                      <span className="admin-role-label">
                        {user.role}
                      </span>
                    </td>

                    <td>{user.location}</td>
                    <td>{user.joined}</td>

                    <td>
                      <span
                        className={`admin-status ${
                          user.status === "Active"
                            ? "confirmed"
                            : "cancelled"
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="admin-outline-button"
                        onClick={() =>
                          setSelectedUser(user)
                        }
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="admin-empty-state"
                  >
                    No users found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-table-footer">
          Showing {filteredUsers.length} of {totalUsers} users
        </div>
      </section>

      {/* USER DETAILS MODAL */}
      {selectedUser && (
        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedUser(null)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setSelectedUser(null);
            }
          }}
        >
          <section
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-user-details-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3 id="admin-user-details-title">
                User Details
              </h3>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSelectedUser(null)}
                aria-label="Close user details"
                autoFocus
              >
                ×
              </button>
            </div>

            <div className="admin-user-profile">
              <div className="admin-large-avatar">
                {selectedUser.name.charAt(0)}
              </div>

              <h2>{selectedUser.name}</h2>
              <p>{selectedUser.role}</p>
            </div>

            <div className="admin-user-details-grid">

              <div>
                <label>User ID</label>
                <p>{selectedUser.id}</p>
              </div>

              <div>
                <label>Full Name</label>
                <p>{selectedUser.name}</p>
              </div>

              <div>
                <label>Mobile Number</label>
                <p>{selectedUser.mobile}</p>
              </div>

              <div>
                <label>Role</label>
                <p>{selectedUser.role}</p>
              </div>

              <div>
                <label>Location</label>
                <p>{selectedUser.location}</p>
              </div>

              <div>
                <label>Joined Date</label>
                <p>{selectedUser.joined}</p>
              </div>

              <div>
                <label>Account Status</label>

                <span
                  className={`admin-status ${
                    selectedUser.status === "Active"
                      ? "confirmed"
                      : "cancelled"
                  }`}
                >
                  {selectedUser.status}
                </span>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-primary-button"
                onClick={() => setSelectedUser(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;