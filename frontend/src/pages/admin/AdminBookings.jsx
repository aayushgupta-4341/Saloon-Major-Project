
import { useState, useEffect } from "react";
import "./Admin.css";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";

const PAGE_LIMIT = 10;

// Proposed shared booking statuses
const bookingStatuses = [
  "PENDING",
  "ACCEPTED",
  "REJECTED",
  "RESCHEDULE_PROPOSED",
  "CANCELLED",
  "PAID",
  "COMPLETED",
  "EXPIRED",
];

const paymentStatuses = [
  "UNPAID",
  "ADVANCE_PAID",
  "PAID",
];

// Format status labels
const formatStatus = (status) => {
  if (!status) return "Not available";

  return status
    .toLowerCase()
    .split("_")
    .map(
      (word) =>
        word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ");
};

// Format amount
const formatAmount = (amount) => {
  if (amount == null || !Number.isFinite(amount)) {
    return "Not available";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
};

// Format appointment date in IST
const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};

// Format appointment time in IST
const formatTime = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
};

const formatDateTime = (value) =>
  value
    ? `${formatDate(value)}, ${formatTime(value)}`
    : "Not available";

// Format customer, stylist and salon references
const formatReference = (reference) => {
  if (!reference) return "Not available";

  return (
    reference.name ||
    reference.id ||
    "Not available"
  );
};

// Format service names
const formatServices = (services) => {
  if (!Array.isArray(services) || !services.length) {
    return "Not available";
  }

  return services
    .map((service) => service.name || "Unnamed service")
    .join(", ");
};

// Booking status colors
const getBookingStatusClass = (status) => {
  switch (status) {
    case "ACCEPTED":
    case "PAID":
      return "confirmed";

    case "PENDING":
    case "RESCHEDULE_PROPOSED":
      return "requested";

    case "COMPLETED":
      return "completed";

    case "REJECTED":
    case "CANCELLED":
    case "EXPIRED":
      return "cancelled";

    default:
      return "";
  }
};

// Payment status colors
const getPaymentStatusClass = (status) => {
  switch (status) {
    case "PAID":
      return "confirmed";

    case "ADVANCE_PAID":
      return "requested";

    case "UNPAID":
      return "cancelled";

    default:
      return "";
  }
};

function AdminBookings({ token, onLogout }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const [selectedBooking, setSelectedBooking] =
    useState(null);

  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState(null);
  const [availability, setAvailability] = useState(null);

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

  // Fetch bookings from protected Admin API
  useEffect(() => {
    if (!token) {
      setLoading(false);
      setError("Admin authentication required");
      setBookings([]);
      setStats(null);
      setPagination(null);
      return;
    }

    const controller = new AbortController();

    setLoading(true);
    setError("");
    setSelectedBooking(null);

    const fetchBookings = async () => {
      try {
        const params = new URLSearchParams({
          search: search.trim(),
          status: statusFilter,
          paymentStatus: paymentFilter,
          page: String(page),
          limit: String(PAGE_LIMIT),
        });

        const response = await fetch(
          `${API_URL}/api/admin/bookings?${params}`,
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

        if (controller.signal.aborted) return;

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch bookings"
          );
        }

        if (
          !Array.isArray(data.bookings) ||
          !data.stats ||
          typeof data.stats !== "object"
        ) {
          throw new Error(
            "Invalid booking API response"
          );
        }

        setBookings(data.bookings);
        setStats(data.stats);
        setAvailability(data.availability || null);

        setIntegrationPending(
          Boolean(data.integrationPending)
        );

        setResultsComplete(
          Boolean(data.resultsComplete)
        );

        setPagination(data.pagination || null);
        setUpdatedAt(data.updatedAt || null);
      } catch (err) {
        if (
          err.name === "AbortError" ||
          controller.signal.aborted
        ) {
          return;
        }

        setError(
          err.message || "Unable to load bookings"
        );

        setBookings([]);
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

    // Avoid unnecessary requests while typing
    const timeout = setTimeout(fetchBookings, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [
    token,
    search,
    statusFilter,
    paymentFilter,
    page,
    refreshKey,
    onLogout,
  ]);

  // Format statistics without showing fake zeros
  const getStatValue = (key) => {
    if (loading) return "...";

    if (error || stats?.[key] == null) {
      return "\u2014";
    }

    return Number(stats[key]).toLocaleString("en-IN");
  };

  const bookingStats = [
    {
      title: "Total Bookings",
      key: "totalBookings",
      icon: "\u25A3",
      color: "blue",
      description: "All appointments",
    },
    {
      title: "Pending Bookings",
      key: "pendingBookings",
      icon: "\u25F7",
      color: "orange",
      description: "Awaiting stylist response",
    },
    {
      title: "Accepted Bookings",
      key: "acceptedBookings",
      icon: "\u2713",
      color: "green",
      description: "Accepted appointments",
    },
    {
      title: "Completed Bookings",
      key: "completedBookings",
      icon: "\u2714",
      color: "purple",
      description: "Successfully completed",
    },
  ];

  // Reset all filters
  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPaymentFilter("all");
    setPage(1);
  };

  // Pagination controls
  const canGoPrevious =
    !loading && !error && page > 1;

  const canGoNext =
    !loading &&
    !error &&
    resultsComplete &&
    pagination?.totalPages != null &&
    page < pagination.totalPages;

  return (
    <div className="admin-bookings-page">

      {/* PAGE HEADING */}
      <section className="admin-welcome">
        <div>
          <h1>Booking Management</h1>

          <p>
            Monitor appointments, booking statuses
            and reschedule requests across the platform.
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
            <h3>Booking API Status</h3>

            <p>
              {loading
                ? "Loading booking information..."
                : error
                ? "Unable to fetch booking information"
                : "Connected to protected Booking API"}
            </p>

            {updatedAt && (
              <p>
                Last updated:{" "}
                {formatDateTime(updatedAt)}
              </p>
            )}
          </div>

          <button
            type="button"
            className="admin-outline-button"
            disabled={loading}
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {error && (
          <p
            role="alert"
            style={{
              color: "#dc2626",
              padding: "12px",
            }}
          >
            {error}
          </p>
        )}

        {!loading && !error && integrationPending && (
          <div
            className="admin-demo-notice"
            style={{ margin: "12px" }}
          >
            <strong>Shared Model Integration Pending</strong>

            <p>
              {availability?.bookings
                ? "Booking records are available, but some related models are not integrated."
                : "The shared Booking model is not registered yet. Real booking records and statistics will appear after integration."}
            </p>

            <p>
              Booking model:{" "}
              {availability?.bookings
                ? "Available"
                : "Pending"}
              {" | "}
              Customers:{" "}
              {availability?.customers
                ? "Available"
                : "Pending"}
              {" | "}
              Stylists:{" "}
              {availability?.stylists
                ? "Available"
                : "Pending"}
              {" | "}
              Salons:{" "}
              {availability?.salons
                ? "Available"
                : "Pending"}
            </p>
          </div>
        )}

        <div
          className="admin-demo-notice"
          style={{ margin: "12px" }}
        >
          This module is read-only. Booking status
          changes remain with the authorized customer
          and stylist workflows. Payment transaction
          amounts are pending integration.
        </div>
      </section>

      {/* STATISTICS CARDS */}
      <section className="admin-stats-grid">
        {bookingStats.map((stat) => (
          <article
            className="admin-stat-card"
            key={stat.key}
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

            <p>
              {loading
                ? "Loading..."
                : error
                ? "Unable to fetch statistics"
                : stats?.[stat.key] == null
                ? "Integration pending"
                : stat.description}
            </p>
          </article>
        ))}
      </section>

      {/* RESCHEDULE NOTICE */}
      <div className="admin-reschedule-notice">
        <div>
          <strong>Reschedule Requests</strong>

          <p>
            {loading
              ? "Loading reschedule information..."
              : error
              ? "Unable to load reschedule information."
              : stats?.rescheduledBookings == null
              ? "Reschedule statistics are not available yet."
              : `${stats.rescheduledBookings} booking(s) awaiting customer response.`}
          </p>
        </div>

        <button
          type="button"
          className="admin-outline-button"
          onClick={() => {
            setSearch("");
            setPaymentFilter("all");
            setStatusFilter("RESCHEDULE_PROPOSED");
            setPage(1);
          }}
        >
          View Requests
        </button>
      </div>

      {/* BOOKING TABLE */}
      <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <h3>All Bookings</h3>
            <p>Monitor customer appointments</p>
          </div>

          <span className="admin-panel-tag">
            {loading
              ? "Loading..."
              : error
              ? "Unavailable"
              : !resultsComplete
              ? "Results incomplete"
              : `${pagination?.totalRecords ?? 0} bookings`}
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="admin-filter-bar">

          <div className="admin-search-field">
            <label htmlFor="admin-booking-search">
              Search Bookings
            </label>

            <input
              id="admin-booking-search"
              type="search"
              maxLength={100}
              placeholder="Search full ID, customer, salon or service..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="admin-filter-field">
            <label htmlFor="admin-booking-status">
              Booking Status
            </label>

            <select
              id="admin-booking-status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Statuses</option>

              {bookingStatuses.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-filter-field">
            <label htmlFor="admin-payment-filter">
              Payment Status
            </label>

            <select
              id="admin-payment-filter"
              value={paymentFilter}
              onChange={(event) => {
                setPaymentFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Payments</option>

              {paymentStatuses.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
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

        {/* BOOKINGS TABLE */}
        <div className="admin-table-wrapper">
          <table className="admin-table admin-bookings-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Salon</th>
                <th>Stylist</th>
                <th>Service</th>
                <th>Appointment (IST)</th>
                <th>Amount</th>
                <th>Booking Status</th>
                <th>Payment Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={10}
                    className="admin-empty-state"
                  >
                    Loading bookings...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={10}
                    className="admin-empty-state"
                  >
                    Unable to load bookings. Please refresh.
                  </td>
                </tr>
              ) : bookings.length > 0 ? (
                bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td title={booking.id}>
                      {booking.id}
                    </td>

                    <td>
                      {formatReference(booking.customer)}
                    </td>

                    <td>
                      {formatReference(booking.salon)}
                    </td>

                    <td>
                      {formatReference(booking.stylist)}
                    </td>

                    <td>
                      {formatServices(booking.services)}
                    </td>

                    <td>
                      <div className="admin-appointment-date">
                        <strong>
                          {formatDate(booking.scheduledAt)}
                        </strong>

                        <small>
                          {formatTime(booking.scheduledAt)}
                        </small>
                      </div>
                    </td>

                    <td>
                      <strong>
                        {formatAmount(booking.totalAmount)}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`admin-status ${getBookingStatusClass(
                          booking.status
                        )}`}
                      >
                        {formatStatus(booking.status)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-status ${getPaymentStatusClass(
                          booking.paymentStatus
                        )}`}
                      >
                        {formatStatus(booking.paymentStatus)}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="admin-outline-button"
                        onClick={() =>
                          setSelectedBooking(booking)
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
                    colSpan={10}
                    className="admin-empty-state"
                  >
                    {!availability?.bookings
                      ? "Booking records will appear after shared model integration."
                      : !resultsComplete
                      ? "Search results are incomplete because related models are unavailable."
                      : "No bookings found matching your filters."}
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
              ? "Loading..."
              : error
              ? "Booking information unavailable"
              : !resultsComplete
              ? `Showing ${bookings.length} available records. Total unavailable.`
              : `Showing ${bookings.length} of ${
                  pagination?.totalRecords ?? 0
                } bookings`}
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
                  Math.max(previous - 1, 1)
                )
              }
            >
              Previous
            </button>

            <span>
              Page {page}
              {!loading &&
                !error &&
                resultsComplete &&
                pagination?.totalPages > 0 &&
                ` of ${pagination.totalPages}`}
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

      {/* BOOKING DETAILS POPUP */}
      {selectedBooking && (
        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedBooking(null)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setSelectedBooking(null);
            }
          }}
        >
          <section
            className="admin-modal admin-booking-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-details-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3 id="booking-details-title">
                Booking Details
              </h3>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
                autoFocus
              >
                {"\u00D7"}
              </button>
            </div>

            <div className="admin-user-profile">
              <div className="admin-large-avatar">
                {"\u25A3"}
              </div>

              <h2 style={{ overflowWrap: "anywhere" }}>
                {selectedBooking.id}
              </h2>

              <p>
                {formatServices(selectedBooking.services)}
              </p>
            </div>

            {/* APPOINTMENT DETAILS */}
            <div className="admin-user-details-grid">
              <div>
                <label>Customer Name</label>
                <p>
                  {formatReference(selectedBooking.customer)}
                </p>
              </div>

              <div>
                <label>Mobile Number</label>
                <p>
                  {selectedBooking.customerMobile ||
                    "Not available"}
                </p>
              </div>

              <div>
                <label>Salon</label>
                <p>
                  {formatReference(selectedBooking.salon)}
                </p>
              </div>

              <div>
                <label>Stylist</label>
                <p>
                  {formatReference(selectedBooking.stylist)}
                </p>
              </div>

              <div>
                <label>Booked Services</label>
                <p>
                  {formatServices(selectedBooking.services)}
                </p>
              </div>

              <div>
                <label>Appointment Date</label>
                <p>
                  {formatDate(selectedBooking.scheduledAt)}
                </p>
              </div>

              <div>
                <label>Appointment Time (IST)</label>
                <p>
                  {formatTime(selectedBooking.scheduledAt)}
                </p>
              </div>

              <div>
                <label>Appointment End (IST)</label>
                <p>
                  {formatDateTime(selectedBooking.endAt)}
                </p>
              </div>

              <div>
                <label>Total Duration</label>
                <p>
                  {selectedBooking.totalDurationMin == null
                    ? "Not available"
                    : `${selectedBooking.totalDurationMin} minutes`}
                </p>
              </div>

              <div>
                <label>Service Address</label>
                <p>
                  {selectedBooking.serviceAddress ||
                    "Not available"}
                </p>
              </div>

              <div>
                <label>Booking Created</label>
                <p>
                  {formatDateTime(selectedBooking.createdAt)}
                </p>
              </div>

              <div>
                <label>Booking Status</label>

                <span
                  className={`admin-status ${getBookingStatusClass(
                    selectedBooking.status
                  )}`}
                >
                  {formatStatus(selectedBooking.status)}
                </span>
              </div>
            </div>

            {/* SERVICE BREAKDOWN */}
            <div className="admin-booking-summary">
              <h3>Service Breakdown</h3>

              {(selectedBooking.services || []).length > 0
                ? selectedBooking.services.map(
                    (service, index) => (
                      <div
                        className="admin-summary-row"
                        key={`${service.name}-${index}`}
                      >
                        <span>
                          {service.name || "Unnamed service"}

                          {service.durationMin != null &&
                            ` (${service.durationMin} min)`}
                        </span>

                        <strong>
                          {formatAmount(service.price)}
                        </strong>
                      </div>
                    )
                  )
                : <p>No service details available.</p>}
            </div>

            {/* PAYMENT SUMMARY */}
            <div className="admin-booking-summary">
              <h3>Payment Summary</h3>

              <div className="admin-summary-row">
                <span>Total Amount</span>

                <strong>
                  {formatAmount(selectedBooking.totalAmount)}
                </strong>
              </div>

              <div className="admin-summary-row">
                <span>Total Paid</span>

                <strong>
                  {formatAmount(selectedBooking.amountPaid)}
                </strong>
              </div>

              <div className="admin-summary-row">
                <span>Remaining Amount</span>

                <strong>
                  {formatAmount(selectedBooking.balanceAmount)}
                </strong>
              </div>

              <div className="admin-summary-row">
                <span>Payment Status</span>

                <span
                  className={`admin-status ${getPaymentStatusClass(
                    selectedBooking.paymentStatus
                  )}`}
                >
                  {formatStatus(selectedBooking.paymentStatus)}
                </span>
              </div>

              <p style={{ marginTop: "12px" }}>
                Transaction amounts are unavailable until
                payment model integration.
              </p>
            </div>

            {/* RESCHEDULE INFORMATION */}
            {selectedBooking.reschedule?.proposedAt && (
              <div className="admin-reschedule-details">
                <h3>Reschedule Information</h3>

                <div className="admin-summary-row">
                  <span>Previous Appointment</span>

                  <strong>
                    {formatDateTime(
                      selectedBooking.reschedule.previousAt
                    )}
                  </strong>
                </div>

                <div className="admin-summary-row">
                  <span>Proposed Appointment</span>

                  <strong>
                    {formatDateTime(
                      selectedBooking.reschedule.proposedAt
                    )}
                  </strong>
                </div>

                <div className="admin-summary-row">
                  <span>Offer Expiry</span>

                  <strong>
                    {formatDateTime(
                      selectedBooking.reschedule.expiresAt
                    )}
                  </strong>
                </div>

                <div className="admin-summary-row">
                  <span>Responded At</span>

                  <strong>
                    {formatDateTime(
                      selectedBooking.reschedule.respondedAt
                    )}
                  </strong>
                </div>

                <div className="admin-reschedule-reason">
                  <strong>Reason</strong>

                  <p>
                    {selectedBooking.reschedule.note ||
                      "Not available"}
                  </p>
                </div>

                <div className="admin-reschedule-reason">
                  <strong>Current Booking Status</strong>

                  <p>
                    {selectedBooking.status ===
                    "RESCHEDULE_PROPOSED"
                      ? "Awaiting customer response"
                      : formatStatus(selectedBooking.status)}
                  </p>
                </div>
              </div>
            )}

            {/* REJECTION REASON */}
            {selectedBooking.rejectionReason && (
              <div className="admin-reschedule-details">
                <h3>Rejection Reason</h3>

                <p>{selectedBooking.rejectionReason}</p>
              </div>
            )}

            {/* STATUS HISTORY */}
            <div className="admin-booking-summary">
              <h3>Booking Status History</h3>

              {(selectedBooking.statusHistory || []).length > 0
                ? selectedBooking.statusHistory.map(
                    (entry, index) => (
                      <div
                        key={`${entry.at}-${index}`}
                        style={{
                          padding: "10px 0",
                          borderBottom: "1px solid #e8ebef",
                        }}
                      >
                        <div className="admin-summary-row">
                          <span>
                            {formatStatus(entry.status)}
                          </span>

                          <strong>
                            {formatDateTime(entry.at)}
                          </strong>
                        </div>

                        <p>
                          Updated by:{" "}
                          {formatStatus(entry.role)}
                        </p>

                        {entry.note && (
                          <p>{entry.note}</p>
                        )}
                      </div>
                    )
                  )
                : <p>No status history available.</p>}
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-primary-button"
                onClick={() => setSelectedBooking(null)}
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

export default AdminBookings;
