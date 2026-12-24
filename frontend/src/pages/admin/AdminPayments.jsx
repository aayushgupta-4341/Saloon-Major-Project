import { useState, useEffect } from "react";
import "./Admin.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

// Format Indian currency
const formatAmount = (amount) => {
  if (amount == null || !Number.isFinite(Number(amount))) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount));
};

// Format payment status
const formatStatus = (status) => {
  switch (status) {
    case "PAID":
      return "Paid";
    case "ADVANCE_PAID":
      return "Advance Paid";
    case "UNPAID":
      return "Unpaid";
    default:
      return status || "Not Available";
  }
};

// Payment status colors
const getPaymentStatusClass = (status) => {
  switch (formatStatus(status)) {
    case "Paid":
      return "confirmed";
    case "Advance Paid":
      return "requested";
    case "Unpaid":
      return "cancelled";
    default:
      return "";
  }
};

const formatDate = (date) => {
  if (!date) return "Not Available";

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime())
    ? "Not Available"
    : parsed.toLocaleString("en-IN");
};

const getPaymentProgress = (payment) => {
  if (
    payment?.totalAmount == null ||
    payment?.paidAmount == null ||
    !Number.isFinite(Number(payment.totalAmount)) ||
    !Number.isFinite(Number(payment.paidAmount)) ||
    Number(payment.totalAmount) <= 0
  ) {
    return null;
  }

  return Math.max(
    0,
    Math.min(
      100,
      Math.round(
        (Number(payment.paidAmount) /
          Number(payment.totalAmount)) *
          100
      )
    )
  );
};

function AdminPayments({ token, onLogout }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedPayment, setSelectedPayment] =
    useState(null);

  const limit = 10;

  // Fetch payment records from protected API
  useEffect(() => {
    if (!token) {
      setData(null);
      setError("Admin authentication required.");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    setLoading(true);
    setError("");
    setData(null);

    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          search: search.trim(),
          status: statusFilter,
          method: methodFilter,
          page: String(page),
          limit: String(limit),
        });

        const response = await fetch(
          `${API_URL}/api/admin/payments?${params}`,
          {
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
          setData(null);
          setError("Admin session expired or access denied.");
          onLogout?.();
          return;
        }

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to fetch payments"
          );
        }

        if (!controller.signal.aborted) {
          setData(result);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setData(null);
          setError(
            err.message || "Unable to connect to Payment API"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    token,
    onLogout,
    search,
    statusFilter,
    methodFilter,
    page,
    refreshKey,
  ]);

  // Close popup using Escape
  useEffect(() => {
    if (!selectedPayment) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedPayment(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedPayment]);

  const payments = data?.payments || [];

  const totalRecords = data?.stats?.totalRecords ?? null;
  const totalCollected = data?.stats?.totalCollected ?? null;
  const totalOutstanding =
    data?.stats?.totalOutstanding ?? null;

  const fullyPaid = data?.stats?.fullyPaid ?? null;
  const advancePaid = data?.stats?.advancePaid ?? null;
  const unpaid = data?.stats?.unpaid ?? null;

  const integrationPending =
    data?.integrationPending ?? false;

  const resultsComplete =
    data?.resultsComplete ?? false;

  const totalPages =
    data?.pagination?.totalPages ?? null;

  const filteredTotal =
    data?.pagination?.totalRecords ?? null;

  const paymentStatuses =
    data?.allowedValues?.statuses || [
      "PAID",
      "ADVANCE_PAID",
      "UNPAID",
    ];

  const paymentMethods =
    data?.allowedValues?.methods || [
      "UPI",
      "Card",
      "Not Selected",
    ];

  const stats = [
    {
      title: "Payment Records",
      value: totalRecords ?? "—",
      icon: "\u25A4",
      color: "blue",
      description: "All payment records",
    },
    {
      title: "Total Collected",
      value: formatAmount(totalCollected),
      icon: "\u20B9",
      color: "green",
      description: "Payments received",
    },
    {
      title: "Outstanding Amount",
      value: formatAmount(totalOutstanding),
      icon: "\u25F7",
      color: "orange",
      description: "Remaining booking balances",
    },
    {
      title: "Fully Paid",
      value: fullyPaid ?? "—",
      icon: "\u2713",
      color: "purple",
      description: "Fully paid bookings",
    },
  ];

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setMethodFilter("all");
    setPage(1);
  };

  const filterByStatus = (status) => {
    setSearch("");
    setMethodFilter("all");
    setStatusFilter(status);
    setPage(1);
  };

  const paymentProgress =
    getPaymentProgress(selectedPayment);

  return (
    <div className="admin-payments-page">

      {/* PAGE HEADING */}

      <section className="admin-welcome">
        <div>
          <h1>Payment Management</h1>

          <p>
            Monitor payments, advance collections
            and outstanding booking balances.
          </p>

          <p>
            {data
              ? "Connected to protected Payment API"
              : loading
              ? "Connecting to Payment API..."
              : "Payment API unavailable"}
          </p>

          {data?.updatedAt && (
            <p>
              Last updated: {formatDate(data.updatedAt)}
            </p>
          )}
        </div>

        <button
          type="button"
          className="admin-outline-button"
          disabled={loading}
          onClick={() => setRefreshKey((key) => key + 1)}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </section>

      {/* ERROR MESSAGE */}

      {error && (
        <section className="admin-panel" role="alert">
          <h3>Unable to Load Payments</h3>
          <p>{error}</p>

          <button
            type="button"
            className="admin-outline-button"
            onClick={() => setRefreshKey((key) => key + 1)}
          >
            Try Again
          </button>
        </section>
      )}

      {/* INTEGRATION NOTICE */}

      {integrationPending && (
        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h3>Shared Payment Integration Pending</h3>

              <p>
                Actual payment records and transaction
                statistics will become available after
                shared model and query integration.
              </p>
            </div>
          </div>

          <p>
            Payment model:{" "}
            <strong>
              {data?.availability?.payments
                ? "Available"
                : "Not integrated"}
            </strong>
          </p>

          <p>
            Booking model:{" "}
            <strong>
              {data?.availability?.bookings
                ? "Available"
                : "Not integrated"}
            </strong>
          </p>

          <p>
            Transaction amounts and payment details
            are currently unavailable.
          </p>
        </section>
      )}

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

      {/* PAYMENT STATUS OVERVIEW */}

      <section className="admin-panel admin-payment-overview">

        <div className="admin-panel-header">
          <div>
            <h3>Payment Overview</h3>
            <p>Distribution of payment statuses</p>
          </div>
        </div>

        <div className="admin-payment-status-grid">

          <button
            type="button"
            className="admin-payment-status-card paid"
            onClick={() => filterByStatus("PAID")}
          >
            <div className="admin-payment-status-icon">
              {"\u2713"}
            </div>

            <div>
              <span>Fully Paid</span>
              <h2>{fullyPaid ?? "—"}</h2>
            </div>
          </button>

          <button
            type="button"
            className="admin-payment-status-card advance"
            onClick={() => filterByStatus("ADVANCE_PAID")}
          >
            <div className="admin-payment-status-icon">
              {"\u20B9"}
            </div>

            <div>
              <span>Advance Paid</span>
              <h2>{advancePaid ?? "—"}</h2>
            </div>
          </button>

          <button
            type="button"
            className="admin-payment-status-card unpaid"
            onClick={() => filterByStatus("UNPAID")}
          >
            <div className="admin-payment-status-icon">
              {"\u25F7"}
            </div>

            <div>
              <span>Unpaid</span>
              <h2>{unpaid ?? "—"}</h2>
            </div>
          </button>

        </div>
      </section>

      {/* PAYMENT RECORDS */}

      <section className="admin-panel">

        <div className="admin-panel-header">
          <div>
            <h3>Payment Records</h3>
            <p>Track booking payments and collections</p>
          </div>

          <span className="admin-panel-tag">
            {filteredTotal == null
              ? "Records unavailable"
              : `${filteredTotal} records`}
          </span>
        </div>

        {/* SEARCH AND FILTERS */}

        <div className="admin-filter-bar">

          <div className="admin-search-field">
            <label htmlFor="payment-search">
              Search Payments
            </label>

            <input
              id="payment-search"
              type="search"
              maxLength={100}
              placeholder="Search payment, booking or customer..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="admin-filter-field">
            <label htmlFor="payment-status">
              Payment Status
            </label>

            <select
              id="payment-status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Statuses</option>

              {paymentStatuses.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-filter-field">
            <label htmlFor="payment-method">
              Payment Method
            </label>

            <select
              id="payment-method"
              value={methodFilter}
              onChange={(event) => {
                setMethodFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Methods</option>

              {paymentMethods.map((method) => (
                <option key={method} value={method}>
                  {method}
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

        {/* PAYMENT TABLE */}

        <div className="admin-table-wrapper">

          <table className="admin-table admin-payments-table">

            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Salon</th>
                <th>Total Amount</th>
                <th>Paid Amount</th>
                <th>Remaining</th>
                <th>Method</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan={10} className="admin-empty-state">
                    Loading payment records...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={10} className="admin-empty-state">
                    Unable to load payment records.
                  </td>
                </tr>
              ) : payments.length > 0 ? (
                payments.map((payment) => (
                  <tr key={payment.id}>

                    <td>{payment.id || "—"}</td>
                    <td>{payment.bookingId || "—"}</td>
                    <td>{payment.customer || "—"}</td>
                    <td>{payment.salon || "—"}</td>

                    <td>
                      <strong>
                        {formatAmount(payment.totalAmount)}
                      </strong>
                    </td>

                    <td>
                      <span className="admin-paid-amount">
                        {formatAmount(payment.paidAmount)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          payment.remainingAmount == null
                            ? ""
                            : payment.remainingAmount > 0
                            ? "admin-remaining-amount"
                            : "admin-paid-amount"
                        }
                      >
                        {formatAmount(payment.remainingAmount)}
                      </span>
                    </td>

                    <td>
                      <span className="admin-role-label">
                        {payment.method || "Not Available"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-status ${getPaymentStatusClass(
                          payment.status
                        )}`}
                      >
                        {formatStatus(payment.status)}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="admin-outline-button"
                        onClick={() => setSelectedPayment(payment)}
                      >
                        View
                      </button>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className="admin-empty-state">
                    {integrationPending
                      ? "Payment records are unavailable until shared model integration is completed."
                      : resultsComplete
                      ? "No payment records found."
                      : "Payment results are currently unavailable."}
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        {/* PAGINATION */}

        <div className="admin-table-footer">

          <span>
            {loading
              ? "Loading..."
              : filteredTotal == null
              ? "Total payment records unavailable"
              : `Showing ${payments.length} of ${filteredTotal} payment records`}
          </span>

          {resultsComplete && totalPages > 1 && (
            <div>

              <button
                type="button"
                className="admin-outline-button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((value) => value - 1)}
              >
                Previous
              </button>

              <span>
                {" "}Page {page} of {totalPages}{" "}
              </span>

              <button
                type="button"
                className="admin-outline-button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
              </button>

            </div>
          )}

        </div>
      </section>

      {/* PAYMENT DETAILS POPUP */}

      {selectedPayment && (
        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedPayment(null)}
        >
          <section
            className="admin-modal admin-payment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-details-title"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="admin-modal-header">
              <h3 id="payment-details-title">
                Payment Details
              </h3>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSelectedPayment(null)}
                aria-label="Close payment details"
                autoFocus
              >
                {"\u00D7"}
              </button>
            </div>

            <div className="admin-user-profile">

              <div className="admin-large-avatar">
                {"\u20B9"}
              </div>

              <h2>{selectedPayment.id || "—"}</h2>

              <p>
                {selectedPayment.service || "Not Available"}
              </p>

              <span
                className={`admin-status ${getPaymentStatusClass(
                  selectedPayment.status
                )}`}
              >
                {formatStatus(selectedPayment.status)}
              </span>

            </div>

            {/* TRANSACTION DETAILS */}

            <div className="admin-user-details-grid">

              {[
                ["Payment ID", selectedPayment.id],
                ["Booking ID", selectedPayment.bookingId],
                ["Customer Name", selectedPayment.customer],
                ["Salon", selectedPayment.salon],
                ["Service", selectedPayment.service],
                ["Payment Method", selectedPayment.method],
                ["Transaction ID", selectedPayment.transactionId],
                ["Last Payment Date", formatDate(selectedPayment.date)],
              ].map(([label, value]) => (
                <div key={label}>
                  <label>{label}</label>
                  <p>{value || "Not Available"}</p>
                </div>
              ))}

            </div>

            {/* PAYMENT SUMMARY */}

            <div className="admin-booking-summary">

              <h3>Payment Summary</h3>

              <div className="admin-summary-row">
                <span>Total Booking Amount</span>
                <strong>
                  {formatAmount(selectedPayment.totalAmount)}
                </strong>
              </div>

              <div className="admin-summary-row">
                <span>Advance Paid</span>
                <strong>
                  {formatAmount(selectedPayment.advancePaid)}
                </strong>
              </div>

              <div className="admin-summary-row">
                <span>Total Amount Paid</span>

                <strong className="admin-paid-amount">
                  {formatAmount(selectedPayment.paidAmount)}
                </strong>
              </div>

              <div className="admin-summary-row">
                <span>Remaining Amount</span>
                <strong>
                  {formatAmount(selectedPayment.remainingAmount)}
                </strong>
              </div>

              <div className="admin-summary-row">
                <span>Payment Status</span>

                <span
                  className={`admin-status ${getPaymentStatusClass(
                    selectedPayment.status
                  )}`}
                >
                  {formatStatus(selectedPayment.status)}
                </span>
              </div>

              {/* PAYMENT PROGRESS */}

              <div className="admin-payment-progress">

                <div className="admin-payment-progress-header">
                  <span>Payment Progress</span>

                  <strong>
                    {paymentProgress == null
                      ? "Unavailable"
                      : `${paymentProgress}%`}
                  </strong>
                </div>

                {paymentProgress != null && (
                  <div
                    className="admin-payment-progress-track"
                    role="progressbar"
                    aria-label="Payment progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={paymentProgress}
                  >
                    <div
                      className="admin-payment-progress-fill"
                      style={{
                        width: `${paymentProgress}%`,
                      }}
                    />
                  </div>
                )}

              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-primary-button"
                onClick={() => setSelectedPayment(null)}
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

export default AdminPayments;