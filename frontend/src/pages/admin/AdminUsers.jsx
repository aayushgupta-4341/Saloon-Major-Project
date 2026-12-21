
import { useState, useEffect } from "react";
import "./Admin.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const PAGE_LIMIT = 10;

const formatRole = (role) => {
  if (role === "customer") return "Customer";
  if (role === "stylist") return "Stylist";
  return "Not available";
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getVerificationClass = (status) => {
  if (status === "Verified") return "confirmed";
  if (status === "Unverified") return "requested";
  return "";
};

function AdminUsers({ token, onLogout }) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState(null);

  // API states
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [integrationPending, setIntegrationPending] =
    useState(false);
  const [resultsComplete, setResultsComplete] =
    useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);

  // Pagination states
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch users from the protected Admin API
  useEffect(() => {
    if (!token) {
      setLoading(false);
      setError("Admin authentication required.");
      return;
    }

    const controller = new AbortController();

    setLoading(true);
    setError("");
    setSelectedUser(null);

    const fetchUsers = async () => {
      try {
        const params = new URLSearchParams({
          search: search.trim(),
          role: roleFilter,
          verification: statusFilter,
          page: String(page),
          limit: String(PAGE_LIMIT),
        });

        const response = await fetch(
          `${API_URL}/api/admin/users?${params.toString()}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) return;

        if (
          response.status === 401 ||
          response.status === 403
        ) {
          onLogout();
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to fetch registered users.");
        }

        const data = await response.json();

        if (!Array.isArray(data.users) || !data.stats) {
          throw new Error("Invalid user management response.");
        }

        if (!controller.signal.aborted) {
          setUsers(data.users);
          setStats(data.stats);
          setAvailability(data.availability || null);

          setIntegrationPending(
            data.integrationPending === true
          );

          setResultsComplete(
            data.resultsComplete === true
          );

          setPagination(data.pagination || null);
          setUpdatedAt(data.updatedAt || null);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setUsers([]);
          setStats(null);
          setPagination(null);
          setAvailability(null);
          setIntegrationPending(false);
          setResultsComplete(false);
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

    // Avoid sending a request on every immediate keystroke
    const timer = setTimeout(fetchUsers, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    token,
    search,
    roleFilter,
    statusFilter,
    page,
    refreshKey,
    onLogout,
  ]);

  // Reset all filters
  const resetFilters = () => {
    setSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
    setPage(1);
  };

  const refreshUsers = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const getStatValue = (value) => {
    if (loading) return "...";

    if (error || typeof value !== "number") {
      return "\u2014";
    }

    return value.toLocaleString("en-IN");
  };

  const getStatDescription = (value, description) => {
    if (loading) return "Loading statistics...";

    if (error) return "Unable to load data";

    if (typeof value !== "number") {
      return "Integration pending";
    }

    return description;
  };

  const userStats = [
    {
      title: "Total Users",
      value: stats?.totalUsers,
      icon: "\u2659",
      color: "blue",
      description: "Registered customers and stylists",
    },
    {
      title: "Verified Customers",
      value: stats?.verifiedCustomers,
      icon: "\u2713",
      color: "green",
      description: "Mobile verification completed",
    },
    {
      title: "Unverified Customers",
      value: stats?.unverifiedCustomers,
      icon: "\u25F7",
      color: "orange",
      description: "Mobile verification pending",
    },
    {
      title: "Total Customers",
      value: stats?.totalCustomers,
      icon: "\u2659",
      color: "purple",
      description: "Registered customers",
    },
  ];

  const totalRecords = pagination?.totalRecords;
  const totalPages = pagination?.totalPages;

  const canGoPrevious = !loading && !error && page > 1;

  const canGoNext =
    !loading &&
    !error &&
    resultsComplete &&
    typeof totalPages === "number" &&
    page < totalPages;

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

      {/* API CONNECTION STATUS */}
      <section
        className="admin-panel"
        style={{ marginBottom: "24px" }}
      >
        <div className="admin-panel-header">
          <div>
            <h3>User Management API</h3>

            <p role="status">
              {loading
                ? "Fetching registered users..."
                : error
                ? "Users API unavailable"
                : "Users API connected"}
            </p>

            {!loading && !error && updatedAt && (
              <p>
                Last updated:{" "}
                {new Date(updatedAt).toLocaleString("en-IN")}
              </p>
            )}
          </div>

          <button
            type="button"
            className="admin-outline-button"
            onClick={refreshUsers}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {error && (
          <p
            role="alert"
            style={{ color: "#dc2626" }}
          >
            {error}
          </p>
        )}
      </section>

      {/* MODEL INTEGRATION NOTICE */}
      {!loading && !error && integrationPending && (
        <div
          className="admin-demo-notice"
          style={{ marginBottom: "24px" }}
        >
          Shared user model integration is pending.

          <div style={{ marginTop: "8px" }}>
            Customer model:{" "}
            {availability?.customers
              ? "Available"
              : "Not integrated"}
          </div>

          <div>
            Stylist model:{" "}
            {availability?.stylists
              ? "Available"
              : "Not integrated"}
          </div>

          <div style={{ marginTop: "8px" }}>
            Unavailable statistics are displayed as dashes.
            No sample user records are displayed.
          </div>
        </div>
      )}

      {/* USER STATISTICS */}
      <section
        className="admin-stats-grid"
        aria-busy={loading}
      >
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

            <h2>{getStatValue(stat.value)}</h2>

            <p>
              {getStatDescription(
                stat.value,
                stat.description
              )}
            </p>
          </article>
        ))}
      </section>

      {/* USER MANAGEMENT TABLE */}
      <section className="admin-panel">

        <div className="admin-panel-header">
          <div>
            <h3>Registered Users</h3>
            <p>
              View and monitor platform user information
            </p>
          </div>

          <span className="admin-panel-tag">
            {loading
              ? "Loading..."
              : error
              ? "Unavailable"
              : resultsComplete
              ? `${totalRecords ?? 0} users`
              : "Partial data"}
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
              placeholder="Search name, mobile or location..."
              maxLength={100}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="admin-filter-field">
            <label htmlFor="admin-role-filter">
              User Role
            </label>

            <select
              id="admin-role-filter"
              value={roleFilter}
              onChange={(event) => {
                const value = event.target.value;

                setRoleFilter(value);
                setPage(1);

                if (value === "stylist") {
                  setStatusFilter("all");
                }
              }}
            >
              <option value="all">All Roles</option>
              <option value="customer">Customer</option>
              <option value="stylist">Stylist</option>
            </select>
          </div>

          <div className="admin-filter-field">
            <label htmlFor="admin-status-filter">
              Verification Status
            </label>

            <select
              id="admin-status-filter"
              value={statusFilter}
              disabled={roleFilter === "stylist"}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Statuses</option>
              <option value="verified">Verified</option>
              <option value="unverified">Unverified</option>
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
        <div
          className="admin-table-wrapper"
          aria-busy={loading}
        >
          <table className="admin-table admin-users-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>User Name</th>
                <th>Mobile Number</th>
                <th>Role</th>
                <th>Location</th>
                <th>Joined Date</th>
                <th>Verification</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="admin-empty-state"
                  >
                    Loading registered users...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={8}
                    className="admin-empty-state"
                  >
                    Unable to load users. Please try Refresh.
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map((user) => (
                  <tr key={`${user.role}-${user.id}`}>
                    <td title={user.id}>
                      {user.id.slice(0, 8)}...
                    </td>

                    <td>
                      <div className="admin-user-name">
                        <div className="admin-user-avatar">
                          {user.name?.charAt(0) || "U"}
                        </div>

                        <span>
                          {user.name || "Not available"}
                        </span>
                      </div>
                    </td>

                    <td>
                      {user.mobileNumber || "Not available"}
                    </td>

                    <td>
                      <span className="admin-role-label">
                        {formatRole(user.role)}
                      </span>
                    </td>

                    <td>
                      {user.location || "Not available"}
                    </td>

                    <td>{formatDate(user.joinedAt)}</td>

                    <td>
                      <span
                        className={`admin-status ${getVerificationClass(
                          user.verificationStatus
                        )}`}
                      >
                        {user.verificationStatus ||
                          "Not available"}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="admin-outline-button"
                        onClick={() => setSelectedUser(user)}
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
                    {!resultsComplete
                      ? "User records are unavailable until the required shared models are integrated."
                      : "No users found matching your filters."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER AND PAGINATION */}
        <div className="admin-table-footer">

          <div>
            {loading
              ? "Loading user records..."
              : error
              ? "User records unavailable"
              : resultsComplete
              ? `Showing ${users.length} of ${
                  totalRecords ?? 0
                } matching users`
              : `Showing ${users.length} available records. Complete count unavailable.`}
          </div>

          {!loading && !error && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                marginTop: "12px",
              }}
            >
              <button
                type="button"
                className="admin-outline-button"
                disabled={!canGoPrevious}
                onClick={() =>
                  setPage((previous) =>
                    Math.max(1, previous - 1)
                  )
                }
              >
                Previous
              </button>

              <span>
                Page {page}
                {typeof totalPages === "number"
                  ? ` of ${Math.max(1, totalPages)}`
                  : ""}
              </span>

              <button
                type="button"
                className="admin-outline-button"
                disabled={!canGoNext}
                onClick={() =>
                  setPage((previous) => previous + 1)
                }
              >
                Next
              </button>
            </div>
          )}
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
                {"\u00D7"}
              </button>
            </div>

            <div className="admin-user-profile">
              <div className="admin-large-avatar">
                {selectedUser.name?.charAt(0) || "U"}
              </div>

              <h2>
                {selectedUser.name || "Not available"}
              </h2>

              <p>{formatRole(selectedUser.role)}</p>
            </div>

            <div className="admin-user-details-grid">

              <div>
                <label>User ID</label>
                <p style={{ overflowWrap: "anywhere" }}>
                  {selectedUser.id}
                </p>
              </div>

              <div>
                <label>Full Name</label>
                <p>
                  {selectedUser.name || "Not available"}
                </p>
              </div>

              <div>
                <label>Mobile Number</label>
                <p>
                  {selectedUser.mobileNumber ||
                    "Not available"}
                </p>
              </div>

              <div>
                <label>Role</label>
                <p>{formatRole(selectedUser.role)}</p>
              </div>

              <div>
                <label>Location</label>
                <p>
                  {selectedUser.location ||
                    "Not available"}
                </p>
              </div>

              <div>
                <label>Joined Date</label>
                <p>
                  {formatDate(selectedUser.joinedAt)}
                </p>
              </div>

              <div>
                <label>Verification Status</label>

                <span
                  className={`admin-status ${getVerificationClass(
                    selectedUser.verificationStatus
                  )}`}
                >
                  {selectedUser.verificationStatus ||
                    "Not available"}
                </span>
              </div>

              <div>
                <label>Account Status</label>
                <p>
                  {selectedUser.accountStatus ||
                    "Not available"}
                </p>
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
