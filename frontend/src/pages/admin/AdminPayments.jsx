import { useState } from "react";
import "./Admin.css";

// Temporary payment records
const samplePayments = [
  {
    id: "PAY001",
    bookingId: "BK001",
    customer: "Demo Customer One",
    salon: "Style Studio",
    service: "Haircut",
    totalAmount: 500,
    advancePaid: 100,
    paidAmount: 100,
    remainingAmount: 400,
    method: "UPI",
    date: "20 Dec 2026",
    status: "Advance Paid",
    transactionId: "TXN001",
  },
  {
    id: "PAY002",
    bookingId: "BK002",
    customer: "Demo Customer Two",
    salon: "Glow Salon",
    service: "Facial",
    totalAmount: 1200,
    advancePaid: 0,
    paidAmount: 0,
    remainingAmount: 1200,
    method: "Not Selected",
    date: null,
    status: "Unpaid",
    transactionId: null,
  },
  {
    id: "PAY003",
    bookingId: "BK003",
    customer: "Demo Customer Three",
    salon: "Urban Looks",
    service: "Hair Spa",
    totalAmount: 1500,
    advancePaid: 300,
    paidAmount: 1500,
    remainingAmount: 0,
    method: "Card",
    date: "18 Dec 2026",
    status: "Paid",
    transactionId: "TXN003",
  },
  {
    id: "PAY004",
    bookingId: "BK005",
    customer: "Demo Customer Five",
    salon: "Style Studio",
    service: "Hair Coloring",
    totalAmount: 2500,
    advancePaid: 0,
    paidAmount: 0,
    remainingAmount: 2500,
    method: "Not Selected",
    date: null,
    status: "Unpaid",
    transactionId: null,
  },
  {
    id: "PAY005",
    bookingId: "BK007",
    customer: "Demo Customer Seven",
    salon: "Beauty Lounge",
    service: "Hair Styling",
    totalAmount: 1000,
    advancePaid: 0,
    paidAmount: 0,
    remainingAmount: 1000,
    method: "Not Selected",
    date: null,
    status: "Unpaid",
    transactionId: null,
  },
  {
    id: "PAY006",
    bookingId: "BK008",
    customer: "Demo Customer Eight",
    salon: "Style Studio",
    service: "Haircut and Styling",
    totalAmount: 1000,
    advancePaid: 200,
    paidAmount: 200,
    remainingAmount: 800,
    method: "UPI",
    date: "20 Dec 2026",
    status: "Advance Paid",
    transactionId: "TXN006",
  },
];

// Format Indian currency
const formatAmount = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

// Payment status colors
const getPaymentStatusClass = (status) => {
  switch (status) {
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

function AdminPayments() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");

  const [selectedPayment, setSelectedPayment] =
    useState(null);

  // PAYMENT STATISTICS

  const totalRecords = samplePayments.length;

  const totalCollected = samplePayments.reduce(
    (total, payment) => total + payment.paidAmount,
    0
  );

  const totalOutstanding = samplePayments.reduce(
    (total, payment) =>
      total + payment.remainingAmount,
    0
  );

  const fullyPaid = samplePayments.filter(
    (payment) => payment.status === "Paid"
  ).length;

  const advancePaid = samplePayments.filter(
    (payment) => payment.status === "Advance Paid"
  ).length;

  const unpaid = samplePayments.filter(
    (payment) => payment.status === "Unpaid"
  ).length;

  const stats = [
    {
      title: "Payment Records",
      value: totalRecords,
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
      value: fullyPaid,
      icon: "\u2713",
      color: "purple",
      description: "Fully paid bookings",
    },
  ];

  // SEARCH AND FILTER PAYMENTS

  const filteredPayments = samplePayments.filter(
    (payment) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch = [
        payment.id,
        payment.bookingId,
        payment.customer,
        payment.salon,
        payment.service,
        payment.transactionId || "",
      ].some((value) =>
        value.toLowerCase().includes(searchValue)
      );

      const matchesStatus =
        statusFilter === "All" ||
        payment.status === statusFilter;

      const matchesMethod =
        methodFilter === "All" ||
        payment.method === methodFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesMethod
      );
    }
  );

  // RESET FILTERS

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setMethodFilter("All");
  };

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
        </div>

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
            onClick={() => {
              setSearch("");
              setMethodFilter("All");
              setStatusFilter("Paid");
            }}
          >

            <div className="admin-payment-status-icon">
              {"\u2713"}
            </div>

            <div>
              <span>Fully Paid</span>
              <h2>{fullyPaid}</h2>
            </div>

          </button>

          <button
            type="button"
            className="admin-payment-status-card advance"
            onClick={() => {
              setSearch("");
              setMethodFilter("All");
              setStatusFilter("Advance Paid");
            }}
          >

            <div className="admin-payment-status-icon">
              {"\u20B9"}
            </div>

            <div>
              <span>Advance Paid</span>
              <h2>{advancePaid}</h2>
            </div>

          </button>

          <button
            type="button"
            className="admin-payment-status-card unpaid"
            onClick={() => {
              setSearch("");
              setMethodFilter("All");
              setStatusFilter("Unpaid");
            }}
          >

            <div className="admin-payment-status-icon">
              {"\u25F7"}
            </div>

            <div>
              <span>Unpaid</span>
              <h2>{unpaid}</h2>
            </div>

          </button>

        </div>

      </section>

      {/* PAYMENT RECORDS TABLE */}

      <section className="admin-panel">

        <div className="admin-panel-header">

          <div>
            <h3>Payment Records</h3>
            <p>Track booking payments and collections</p>
          </div>

          <span className="admin-panel-tag">
            {filteredPayments.length} records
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
              placeholder="Search payment, booking or customer..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          <div className="admin-filter-field">

            <label htmlFor="payment-status">
              Payment Status
            </label>

            <select
              id="payment-status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >

              <option value="All">
                All Statuses
              </option>

              <option value="Paid">
                Paid
              </option>

              <option value="Advance Paid">
                Advance Paid
              </option>

              <option value="Unpaid">
                Unpaid
              </option>

            </select>

          </div>

          <div className="admin-filter-field">

            <label htmlFor="payment-method">
              Payment Method
            </label>

            <select
              id="payment-method"
              value={methodFilter}
              onChange={(event) =>
                setMethodFilter(event.target.value)
              }
            >

              <option value="All">
                All Methods
              </option>

              <option value="UPI">UPI</option>
              <option value="Card">Card</option>

              <option value="Not Selected">
                Not Selected
              </option>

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

              {filteredPayments.length > 0 ? (

                filteredPayments.map((payment) => (

                  <tr key={payment.id}>

                    <td>{payment.id}</td>

                    <td>{payment.bookingId}</td>

                    <td>{payment.customer}</td>

                    <td>{payment.salon}</td>

                    <td>
                      <strong>
                        {formatAmount(
                          payment.totalAmount
                        )}
                      </strong>
                    </td>

                    <td>
                      <span className="admin-paid-amount">
                        {formatAmount(
                          payment.paidAmount
                        )}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          payment.remainingAmount > 0
                            ? "admin-remaining-amount"
                            : "admin-paid-amount"
                        }
                      >
                        {formatAmount(
                          payment.remainingAmount
                        )}
                      </span>
                    </td>

                    <td>
                      <span className="admin-role-label">
                        {payment.method}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-status ${getPaymentStatusClass(
                          payment.status
                        )}`}
                      >
                        {payment.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="admin-outline-button"
                        onClick={() =>
                          setSelectedPayment(payment)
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
                    No payment records found.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

        <div className="admin-table-footer">
          Showing {filteredPayments.length} of{" "}
          {totalRecords} payment records
        </div>

      </section>

      {/* PAYMENT DETAILS POPUP */}

      {selectedPayment && (

        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedPayment(null)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setSelectedPayment(null);
            }
          }}
        >

          <section
            className="admin-modal admin-payment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-details-title"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="admin-modal-header">

              <h3 id="payment-details-title">
                Payment Details
              </h3>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() =>
                  setSelectedPayment(null)
                }
                aria-label="Close payment details"
                autoFocus
              >
                {"\u00D7"}
              </button>

            </div>

            {/* PAYMENT HEADER */}

            <div className="admin-user-profile">

              <div className="admin-large-avatar">
                {"\u20B9"}
              </div>

              <h2>{selectedPayment.id}</h2>

              <p>{selectedPayment.service}</p>

              <span
                className={`admin-status ${getPaymentStatusClass(
                  selectedPayment.status
                )}`}
              >
                {selectedPayment.status}
              </span>

            </div>

            {/* TRANSACTION DETAILS */}

            <div className="admin-user-details-grid">

              <div>
                <label>Payment ID</label>
                <p>{selectedPayment.id}</p>
              </div>

              <div>
                <label>Booking ID</label>
                <p>{selectedPayment.bookingId}</p>
              </div>

              <div>
                <label>Customer Name</label>
                <p>{selectedPayment.customer}</p>
              </div>

              <div>
                <label>Salon</label>
                <p>{selectedPayment.salon}</p>
              </div>

              <div>
                <label>Service</label>
                <p>{selectedPayment.service}</p>
              </div>

              <div>
                <label>Payment Method</label>
                <p>{selectedPayment.method}</p>
              </div>

              <div>
                <label>Transaction ID</label>
                <p>
                  {selectedPayment.transactionId ||
                    "Not Available"}
                </p>
              </div>

              <div>
                <label>Last Payment Date</label>
                <p>
                  {selectedPayment.date ||
                    "Not Paid Yet"}
                </p>
              </div>

            </div>

            {/* PAYMENT SUMMARY */}

            <div className="admin-booking-summary">

              <h3>Payment Summary</h3>

              <div className="admin-summary-row">

                <span>Total Booking Amount</span>

                <strong>
                  {formatAmount(
                    selectedPayment.totalAmount
                  )}
                </strong>

              </div>

              <div className="admin-summary-row">

                <span>Advance Paid</span>

                <strong>
                  {formatAmount(
                    selectedPayment.advancePaid
                  )}
                </strong>

              </div>

              <div className="admin-summary-row">

                <span>Total Amount Paid</span>

                <strong className="admin-paid-amount">
                  {formatAmount(
                    selectedPayment.paidAmount
                  )}
                </strong>

              </div>

              <div className="admin-summary-row">

                <span>Remaining Amount</span>

                <strong>
                  {formatAmount(
                    selectedPayment.remainingAmount
                  )}
                </strong>

              </div>

              <div className="admin-summary-row">

                <span>Payment Status</span>

                <span
                  className={`admin-status ${getPaymentStatusClass(
                    selectedPayment.status
                  )}`}
                >
                  {selectedPayment.status}
                </span>

              </div>

              {/* PAYMENT PROGRESS */}

              <div className="admin-payment-progress">

                <div className="admin-payment-progress-header">

                  <span>Payment Progress</span>

                  <strong>
                    {Math.round(
                      (selectedPayment.paidAmount /
                        selectedPayment.totalAmount) *
                        100
                    )}
                    %
                  </strong>

                </div>

                <div
                  className="admin-payment-progress-track"
                  role="progressbar"
                  aria-label="Payment progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(
                    (selectedPayment.paidAmount /
                      selectedPayment.totalAmount) *
                      100
                  )}
                >

                  <div
                    className="admin-payment-progress-fill"
                    style={{
                      width: `${Math.min(
                        100,
                        (selectedPayment.paidAmount /
                          selectedPayment.totalAmount) *
                          100
                      )}%`,
                    }}
                  />

                </div>

              </div>

            </div>

            <div className="admin-modal-footer">

              <button
                type="button"
                className="admin-primary-button"
                onClick={() =>
                  setSelectedPayment(null)
                }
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