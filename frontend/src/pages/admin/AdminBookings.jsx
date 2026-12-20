import { useState } from "react";
import "./Admin.css";

// Temporary booking records for development
const sampleBookings = [
  {
    id: "BK001",
    customer: "Demo Customer One",
    mobile: "90000XXXXX",
    salon: "Style Studio",
    stylist: "Demo Stylist One",
    service: "Haircut",
    date: "20 Dec 2026",
    time: "10:00 AM",
    amount: 500,
    advance: 100,
    status: "Confirmed",
    payment: "Advance Paid",
    reschedule: null,
  },
  {
    id: "BK002",
    customer: "Demo Customer Two",
    mobile: "91000XXXXX",
    salon: "Glow Salon",
    stylist: "Demo Stylist Two",
    service: "Facial",
    date: "21 Dec 2026",
    time: "11:30 AM",
    amount: 1200,
    advance: 0,
    status: "Requested",
    payment: "Unpaid",
    reschedule: null,
  },
  {
    id: "BK003",
    customer: "Demo Customer Three",
    mobile: "92000XXXXX",
    salon: "Urban Looks",
    stylist: "Demo Stylist Three",
    service: "Hair Spa",
    date: "18 Dec 2026",
    time: "02:00 PM",
    amount: 1500,
    advance: 300,
    status: "Completed",
    payment: "Paid",
    reschedule: null,
  },
  {
    id: "BK004",
    customer: "Demo Customer Four",
    mobile: "93000XXXXX",
    salon: "Beauty Lounge",
    stylist: "Demo Stylist Four",
    service: "Manicure",
    date: "21 Dec 2026",
    time: "04:00 PM",
    amount: 800,
    advance: 0,
    status: "Cancelled",
    payment: "Unpaid",
    reschedule: null,
  },
  {
    id: "BK005",
    customer: "Demo Customer Five",
    mobile: "94000XXXXX",
    salon: "Style Studio",
    stylist: "Demo Stylist One",
    service: "Hair Coloring",
    date: "22 Dec 2026",
    time: "12:00 PM",
    amount: 2500,
    advance: 0,
    status: "Accepted",
    payment: "Unpaid",
    reschedule: null,
  },
  {
    id: "BK006",
    customer: "Demo Customer Six",
    mobile: "95000XXXXX",
    salon: "Glow Salon",
    stylist: "Demo Stylist Two",
    service: "Pedicure",
    date: "22 Dec 2026",
    time: "03:00 PM",
    amount: 900,
    advance: 0,
    status: "Rejected",
    payment: "Unpaid",
    reschedule: null,
  },
  {
    id: "BK007",
    customer: "Demo Customer Seven",
    mobile: "96000XXXXX",
    salon: "Beauty Lounge",
    stylist: "Demo Stylist Four",
    service: "Hair Styling",
    date: "23 Dec 2026",
    time: "10:00 AM",
    amount: 1000,
    advance: 0,
    status: "Reschedule Proposed",
    payment: "Unpaid",
    reschedule: {
      proposedDate: "24 Dec 2026",
      proposedTime: "02:00 PM",
      reason: "Stylist unavailable at the original time",
      response: "Awaiting customer response",
    },
  },
  {
    id: "BK008",
    customer: "Demo Customer Eight",
    mobile: "97000XXXXX",
    salon: "Style Studio",
    stylist: "Demo Stylist One",
    service: "Haircut and Styling",
    date: "24 Dec 2026",
    time: "11:00 AM",
    amount: 1000,
    advance: 200,
    status: "Confirmed",
    payment: "Advance Paid",
    reschedule: null,
  },
];

const bookingStatuses = [
  "Requested",
  "Accepted",
  "Rejected",
  "Reschedule Proposed",
  "Confirmed",
  "Completed",
  "Cancelled",
];

// Format amount in Indian rupees
const formatAmount = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

// Booking status colors
const getBookingStatusClass = (status) => {
  switch (status) {
    case "Confirmed":
    case "Accepted":
      return "confirmed";

    case "Requested":
    case "Reschedule Proposed":
      return "requested";

    case "Completed":
      return "completed";

    case "Rejected":
    case "Cancelled":
      return "cancelled";

    default:
      return "";
  }
};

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

function AdminBookings() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Calculate booking statistics
  const totalBookings = sampleBookings.length;

  const pendingBookings = sampleBookings.filter(
    (booking) =>
      [
        "Requested",
        "Accepted",
        "Reschedule Proposed",
      ].includes(booking.status)
  ).length;

  const confirmedBookings = sampleBookings.filter(
    (booking) => booking.status === "Confirmed"
  ).length;

  const completedBookings = sampleBookings.filter(
    (booking) => booking.status === "Completed"
  ).length;

  const bookingStats = [
    {
      title: "Total Bookings",
      value: totalBookings,
      icon: "\u25A3",
      color: "blue",
      description: "All appointments",
    },
    {
      title: "Pending Bookings",
      value: pendingBookings,
      icon: "\u25F7",
      color: "orange",
      description: "Awaiting confirmation",
    },
    {
      title: "Confirmed Bookings",
      value: confirmedBookings,
      icon: "\u2713",
      color: "green",
      description: "Confirmed appointments",
    },
    {
      title: "Completed Bookings",
      value: completedBookings,
      icon: "\u2714",
      color: "purple",
      description: "Successfully completed",
    },
  ];

  // Search and filter bookings
  const filteredBookings = sampleBookings.filter((booking) => {
    const searchValue = search.trim().toLowerCase();

    const matchesSearch = [
      booking.id,
      booking.customer,
      booking.mobile,
      booking.salon,
      booking.stylist,
      booking.service,
    ].some((value) =>
      value.toLowerCase().includes(searchValue)
    );

    const matchesStatus =
      statusFilter === "All" ||
      booking.status === statusFilter;

    const matchesPayment =
      paymentFilter === "All" ||
      booking.payment === paymentFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPayment
    );
  });

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPaymentFilter("All");
  };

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

      {/* STATISTICS CARDS */}
      <section className="admin-stats-grid">
        {bookingStats.map((stat) => (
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

      {/* RESCHEDULE NOTICE */}
      <div className="admin-reschedule-notice">
        <div>
          <strong>Reschedule Requests</strong>

          <p>
            {
              sampleBookings.filter(
                (booking) =>
                  booking.status === "Reschedule Proposed"
              ).length
            }{" "}
            booking(s) awaiting customer response.
          </p>
        </div>

        <button
          type="button"
          className="admin-outline-button"
          onClick={() => {
            setSearch("");
            setPaymentFilter("All");
            setStatusFilter("Reschedule Proposed");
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
            {filteredBookings.length} bookings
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
              placeholder="Search booking, customer or salon..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <div className="admin-filter-field">
            <label htmlFor="admin-booking-status">
              Booking Status
            </label>

            <select
              id="admin-booking-status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="All">All Statuses</option>

              {bookingStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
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
              onChange={(event) =>
                setPaymentFilter(event.target.value)
              }
            >
              <option value="All">All Payments</option>
              <option value="Unpaid">Unpaid</option>
              <option value="Advance Paid">
                Advance Paid
              </option>
              <option value="Paid">Paid</option>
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
                <th>Appointment</th>
                <th>Amount</th>
                <th>Booking Status</th>
                <th>Payment Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredBookings.length > 0 ? (
                filteredBookings.map((booking) => (
                  <tr key={booking.id}>

                    <td>{booking.id}</td>
                    <td>{booking.customer}</td>
                    <td>{booking.salon}</td>
                    <td>{booking.stylist}</td>
                    <td>{booking.service}</td>

                    <td>
                      <div className="admin-appointment-date">
                        <strong>{booking.date}</strong>
                        <small>{booking.time}</small>
                      </div>
                    </td>

                    <td>
                      <strong>
                        {formatAmount(booking.amount)}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`admin-status ${getBookingStatusClass(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-status ${getPaymentStatusClass(
                          booking.payment
                        )}`}
                      >
                        {booking.payment}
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
                    No bookings found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

        <div className="admin-table-footer">
          Showing {filteredBookings.length} of{" "}
          {totalBookings} bookings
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

              <h2>{selectedBooking.id}</h2>
              <p>{selectedBooking.service}</p>

            </div>

            {/* APPOINTMENT DETAILS */}
            <div className="admin-user-details-grid">

              <div>
                <label>Customer Name</label>
                <p>{selectedBooking.customer}</p>
              </div>

              <div>
                <label>Mobile Number</label>
                <p>{selectedBooking.mobile}</p>
              </div>

              <div>
                <label>Salon</label>
                <p>{selectedBooking.salon}</p>
              </div>

              <div>
                <label>Stylist</label>
                <p>{selectedBooking.stylist}</p>
              </div>

              <div>
                <label>Booked Service</label>
                <p>{selectedBooking.service}</p>
              </div>

              <div>
                <label>Appointment Date</label>
                <p>{selectedBooking.date}</p>
              </div>

              <div>
                <label>Appointment Time</label>
                <p>{selectedBooking.time}</p>
              </div>

              <div>
                <label>Booking Status</label>

                <span
                  className={`admin-status ${getBookingStatusClass(
                    selectedBooking.status
                  )}`}
                >
                  {selectedBooking.status}
                </span>
              </div>

            </div>

            {/* PAYMENT SUMMARY */}
            <div className="admin-booking-summary">

              <h3>Payment Summary</h3>

              <div className="admin-summary-row">
                <span>Total Amount</span>
                <strong>
                  {formatAmount(selectedBooking.amount)}
                </strong>
              </div>

              <div className="admin-summary-row">
                <span>Advance Paid</span>
                <strong>
                  {formatAmount(selectedBooking.advance)}
                </strong>
              </div>

              <div className="admin-summary-row">
                <span>Total Paid</span>

                <strong>
                  {formatAmount(
                    selectedBooking.payment === "Paid"
                      ? selectedBooking.amount
                      : selectedBooking.advance
                  )}
                </strong>
              </div>

              <div className="admin-summary-row">
                <span>Remaining Amount</span>

                <strong>
                  {formatAmount(
                    selectedBooking.payment === "Paid" ||
                    ["Cancelled", "Rejected"].includes(
                      selectedBooking.status
                    )
                      ? 0
                      : Math.max(
                          selectedBooking.amount -
                            selectedBooking.advance,
                          0
                        )
                  )}
                </strong>
              </div>

              <div className="admin-summary-row">
                <span>Payment Status</span>

                <span
                  className={`admin-status ${getPaymentStatusClass(
                    selectedBooking.payment
                  )}`}
                >
                  {selectedBooking.payment}
                </span>
              </div>

            </div>

            {/* RESCHEDULE INFORMATION */}
            {selectedBooking.reschedule && (
              <div className="admin-reschedule-details">

                <h3>Reschedule Information</h3>

                <div className="admin-summary-row">
                  <span>Original Date</span>
                  <strong>{selectedBooking.date}</strong>
                </div>

                <div className="admin-summary-row">
                  <span>Original Time</span>
                  <strong>{selectedBooking.time}</strong>
                </div>

                <div className="admin-summary-row">
                  <span>Proposed Date</span>

                  <strong>
                    {selectedBooking.reschedule.proposedDate}
                  </strong>
                </div>

                <div className="admin-summary-row">
                  <span>Proposed Time</span>

                  <strong>
                    {selectedBooking.reschedule.proposedTime}
                  </strong>
                </div>

                <div className="admin-reschedule-reason">
                  <strong>Reason</strong>

                  <p>
                    {selectedBooking.reschedule.reason}
                  </p>
                </div>

                <div className="admin-reschedule-reason">
                  <strong>Customer Response</strong>

                  <p>
                    {selectedBooking.reschedule.response}
                  </p>
                </div>

              </div>
            )}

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