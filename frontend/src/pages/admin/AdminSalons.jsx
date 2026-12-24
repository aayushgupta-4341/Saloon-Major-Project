
import { useState, useEffect } from "react";
import "./Admin.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const PAGE_LIMIT = 10;

// Format salon status
const getStatusClass = (status) => {
  switch (status) {
    case "AA":
      return "confirmed";
    case "IA":
      return "cancelled";
    default:
      return "";
  }
};

// Format salon type
const formatType = (type) => {
  switch (type) {
    case "UNISEX":
      return "Unisex";
    case "MEN":
      return "Men";
    case "WOMEN":
      return "Women";
    default:
      return "Not available";
  }
};

// Format date
const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// Format location
const formatLocation = (address) => {
  if (!address) return "Not available";

  if (typeof address === "string") {
    return address || "Not available";
  }

  return (
    [address.area, address.city, address.state]
      .filter(Boolean)
      .join(", ") ||
    address.line1 ||
    "Not available"
  );
};

// Format complete address
const formatAddress = (address) => {
  if (!address) return "Not available";

  if (typeof address === "string") {
    return address || "Not available";
  }

  return (
    [
      address.line1,
      address.area,
      address.city,
      address.state,
      address.pincode,
    ]
      .filter(Boolean)
      .join(", ") || "Not available"
  );
};

function AdminSalons({ token, onLogout }) {
  const [salons, setSalons] = useState([]);
  const [stats, setStats] = useState(null);
  const [availability, setAvailability] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const [selectedSalon, setSelectedSalon] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);

  const [integrationPending, setIntegrationPending] =
    useState(false);

  const [resultsComplete, setResultsComplete] =
    useState(false);

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch salons from protected API
  useEffect(() => {
    if (!token) {
      setLoading(false);
      setError("Admin authentication required.");
      return;
    }

    const controller = new AbortController();

    setLoading(true);
    setError("");
    setSelectedSalon(null);

    const fetchSalons = async () => {
      try {
        const params = new URLSearchParams({
          search: search.trim(),
          status: statusFilter,
          type: typeFilter,
          page: String(page),
          limit: String(PAGE_LIMIT),
        });

        const response = await fetch(
          `${API_URL}/api/admin/salons?${params.toString()}`,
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
          onLogout?.();
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch salons"
          );
        }

        if (!Array.isArray(data.salons) || !data.stats) {
          throw new Error("Invalid Salon API response");
        }

        if (controller.signal.aborted) return;

        setSalons(data.salons);
        setStats(data.stats);
        setAvailability(data.availability);

        setIntegrationPending(
          Boolean(data.integrationPending)
        );

        setResultsComplete(
          Boolean(data.resultsComplete)
        );

        setPagination(data.pagination);
        setUpdatedAt(data.updatedAt);
      } catch (err) {
        if (
          err.name === "AbortError" ||
          controller.signal.aborted
        ) {
          return;
        }

        setError(err.message || "Unable to fetch salons");
        setSalons([]);
        setStats(null);
        setAvailability(null);
        setPagination(null);
        setUpdatedAt(null);
        setIntegrationPending(false);
        setResultsComplete(false);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    // Delay requests while typing
    const timeout = setTimeout(fetchSalons, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [
    token,
    search,
    statusFilter,
    typeFilter,
    page,
    refreshKey,
    onLogout,
  ]);

  // Display unavailable statistics correctly
  const getStatValue = (value) => {
    if (loading) return "...";

    if (error || value === null || value === undefined) {
      return "\u2014";
    }

    return Number(value).toLocaleString("en-IN");
  };

  const salonStats = [
    {
      title: "Total Salons",
      value: stats?.totalSalons,
      icon: "\u2702",
      color: "blue",
      description: "All registered salons",
    },
    {
      title: "Active Salons",
      value: stats?.activeSalons,
      icon: "\u2713",
      color: "green",
      description: availability?.status
        ? "Currently active salons"
        : "Status integration pending",
    },
    {
      title: "Pending Approvals",
      value: null,
      icon: "\u25F7",
      color: "orange",
      description: "Approval integration pending",
    },
    {
      title: "Inactive Salons",
      value: stats?.inactiveSalons,
      icon: "\u26A0",
      color: "purple",
      description: availability?.status
        ? "Currently inactive salons"
        : "Status integration pending",
    },
  ];

  // Reset filters
  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setTypeFilter("all");
    setPage(1);
  };

  const refreshSalons = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const canGoPrevious =
    !loading && !error && page > 1;

  const canGoNext =
    !loading &&
    !error &&
    resultsComplete &&
    pagination?.totalPages != null &&
    page < pagination.totalPages;

  return (
    <div className="admin-salons-page">

      {/* PAGE HEADING */}
      <section className="admin-welcome">
        <div>
          <h1>Salon Management</h1>
          <p>
            Monitor registered salons and their
            available operational information.
          </p>
        </div>
      </section>

      {/* API CONNECTION STATUS */}
      <section
        className="admin-panel"
        style={{ marginBottom: "20px" }}
      >
        <div className="admin-panel-header">
          <div>
            <h3>Salon API Status</h3>

            <p role="status">
              {loading
                ? "Fetching salon information..."
                : error
                ? "Unable to load salon information"
                : "Connected to protected Salon API"}
            </p>

            {updatedAt && (
              <p style={{ marginTop: "6px" }}>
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
            onClick={refreshSalons}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {error && (
          <div
            className="admin-demo-notice"
            role="alert"
          >
            {error}
          </div>
        )}

        {!loading && !error && integrationPending && (
          <div className="admin-demo-notice">
            <strong>
              {availability?.salons
                ? "Partial Salon Integration"
                : "Shared Salon Model Integration Pending"}
            </strong>

            <p style={{ marginTop: "6px" }}>
              {availability?.salons
                ? "Salon records are connected. Filters for unavailable fields will be enabled after integration."
                : "Actual salon records will appear after the shared Salon model is integrated."}
            </p>

            <p style={{ marginTop: "6px" }}>
              Salon model:{" "}
              {availability?.salons
                ? "Available"
                : "Not integrated"}
            </p>

            {availability?.salons && (
              <p style={{ marginTop: "6px" }}>
                Status filter:{" "}
                {availability?.status
                  ? "Available"
                  : "Pending"}
                {" | "}
                Type filter:{" "}
                {availability?.type
                  ? "Available"
                  : "Pending"}
              </p>
            )}
          </div>
        )}

        <p style={{ marginTop: "12px", fontSize: "13px" }}>
          Approval, suspension and reactivation actions
          will be enabled after the team finalizes the
          salon approval workflow.
        </p>
      </section>

      {/* STATISTICS CARDS */}
      <section className="admin-stats-grid">
        {salonStats.map((stat) => (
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
            <p>{stat.description}</p>
          </article>
        ))}
      </section>

      {/* REGISTERED SALONS */}
      <section className="admin-panel">

        <div className="admin-panel-header">
          <div>
            <h3>Registered Salons</h3>
            <p>Review salon information</p>
          </div>

          <span className="admin-panel-tag">
            {loading
              ? "Loading..."
              : error || !resultsComplete
              ? "Count unavailable"
              : `${pagination?.totalRecords ?? 0} salons`}
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="admin-filter-bar">

          <div className="admin-search-field">
            <label htmlFor="admin-salon-search">
              Search Salons
            </label>

            <input
              id="admin-salon-search"
              type="search"
              placeholder="Search name, phone or location..."
              maxLength={100}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="admin-filter-field">
            <label htmlFor="admin-salon-status">
              Salon Status
            </label>

            <select
              id="admin-salon-status"
              disabled={loading || !availability?.status}
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Statuses</option>
              <option value="AA">Active</option>
              <option value="IA">Inactive</option>
            </select>
          </div>

          <div className="admin-filter-field">
            <label htmlFor="admin-salon-type">
              Salon Type
            </label>

            <select
              id="admin-salon-type"
              disabled={loading || !availability?.type}
              value={typeFilter}
              onChange={(event) => {
                setTypeFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Types</option>
              <option value="UNISEX">Unisex</option>
              <option value="MEN">Men</option>
              <option value="WOMEN">Women</option>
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

        {/* SALONS TABLE */}
        <div className="admin-table-wrapper">
          <table className="admin-table admin-salons-table">

            <thead>
              <tr>
                <th>Salon ID</th>
                <th>Salon Name</th>
                <th>Type</th>
                <th>Location</th>
                <th>Phone</th>
                <th>Rating</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="admin-empty-state"
                  >
                    Loading salon records...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={8}
                    className="admin-empty-state"
                  >
                    Unable to load salon records.
                    Please try refreshing.
                  </td>
                </tr>
              ) : !availability?.salons ? (
                <tr>
                  <td
                    colSpan={8}
                    className="admin-empty-state"
                  >
                    Salon records will be available after
                    shared model integration.
                  </td>
                </tr>
              ) : salons.length > 0 ? (
                salons.map((salon) => (
                  <tr key={salon.id}>

                    <td title={salon.id}>
                      {salon.id
                        ? `${salon.id.slice(-8)}`
                        : "\u2014"}
                    </td>

                    <td>
                      <div className="admin-user-name">
                        <div className="admin-user-avatar">
                          {"\u2702"}
                        </div>

                        <span>{salon.name}</span>
                      </div>
                    </td>

                    <td>{formatType(salon.type)}</td>

                    <td>
                      {formatLocation(salon.address)}
                    </td>

                    <td>{salon.phone || "\u2014"}</td>

                    <td>
                      {salon.rating?.average != null
                        ? `${salon.rating.average} / 5`
                        : "\u2014"}
                    </td>

                    <td>
                      <span
                        className={`admin-status ${getStatusClass(
                          salon.status
                        )}`}
                      >
                        {salon.statusLabel ||
                          "Not available"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-salon-actions">
                        <button
                          type="button"
                          className="admin-outline-button"
                          onClick={() =>
                            setSelectedSalon(salon)
                          }
                        >
                          View
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="admin-empty-state"
                  >
                    No salons found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div
          className="admin-table-footer"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <span>
            {loading
              ? "Loading records..."
              : error
              ? "Records unavailable"
              : resultsComplete
              ? `Showing ${salons.length} of ${
                  pagination?.totalRecords ?? 0
                } matching salons`
              : "Total records unavailable"}
          </span>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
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
              {resultsComplete &&
              pagination?.totalPages > 0
                ? ` of ${pagination.totalPages}`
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
        </div>
      </section>

      {/* SALON DETAILS POPUP */}
      {selectedSalon && (
        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedSalon(null)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setSelectedSalon(null);
            }
          }}
        >
          <section
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="salon-details-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3 id="salon-details-title">
                Salon Details
              </h3>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSelectedSalon(null)}
                aria-label="Close salon details"
                autoFocus
              >
                {"\u00D7"}
              </button>
            </div>

            <div className="admin-user-profile">
              <div className="admin-large-avatar">
                {"\u2702"}
              </div>

              <h2>{selectedSalon.name}</h2>

              <p>
                {formatLocation(selectedSalon.address)}
              </p>
            </div>

            <div className="admin-user-details-grid">

              <div>
                <label>Salon ID</label>
                <p style={{ overflowWrap: "anywhere" }}>
                  {selectedSalon.id}
                </p>
              </div>

              <div>
                <label>Salon Name</label>
                <p>{selectedSalon.name}</p>
              </div>

              <div>
                <label>Salon Type</label>
                <p>{formatType(selectedSalon.type)}</p>
              </div>

              <div>
                <label>Phone Number</label>
                <p>
                  {selectedSalon.phone || "Not available"}
                </p>
              </div>

              <div>
                <label>Address</label>
                <p>
                  {formatAddress(selectedSalon.address)}
                </p>
              </div>

              <div>
                <label>Registered Date</label>
                <p>
                  {formatDate(selectedSalon.createdAt)}
                </p>
              </div>

              <div>
                <label>Opening Time</label>
                <p>
                  {selectedSalon.openingTime ||
                    "Not available"}
                </p>
              </div>

              <div>
                <label>Closing Time</label>
                <p>
                  {selectedSalon.closingTime ||
                    "Not available"}
                </p>
              </div>

              <div>
                <label>Average Rating</label>
                <p>
                  {selectedSalon.rating?.average != null
                    ? `${selectedSalon.rating.average} / 5`
                    : "Not available"}
                </p>
              </div>

              <div>
                <label>Total Reviews</label>
                <p>
                  {selectedSalon.rating?.count ??
                    "Not available"}
                </p>
              </div>

              <div>
                <label>Salon Status</label>

                <span
                  className={`admin-status ${getStatusClass(
                    selectedSalon.status
                  )}`}
                >
                  {selectedSalon.statusLabel ||
                    "Not available"}
                </span>
              </div>

              <div>
                <label>Approval Status</label>
                <p>Integration pending</p>
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label>About Salon</label>
                <p>
                  {selectedSalon.about || "Not available"}
                </p>
              </div>

            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-primary-button"
                onClick={() => setSelectedSalon(null)}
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

export default AdminSalons;