import { useState } from "react";
import "./Admin.css";

// Temporary salon records for development
const initialSalons = [
  {
    id: "SAL001",
    name: "Style Studio",
    owner: "Demo Owner One",
    mobile: "90000XXXXX",
    location: "Hyderabad",
    branches: 2,
    stylists: 5,
    joined: "17 Dec 2026",
    status: "Approved",
  },
  {
    id: "SAL002",
    name: "Glow Salon",
    owner: "Demo Owner Two",
    mobile: "91000XXXXX",
    location: "Kukatpally",
    branches: 1,
    stylists: 4,
    joined: "18 Dec 2026",
    status: "Approved",
  },
  {
    id: "SAL003",
    name: "Elegance Salon",
    owner: "Demo Owner Three",
    mobile: "92000XXXXX",
    location: "Madhapur",
    branches: 1,
    stylists: 3,
    joined: "19 Dec 2026",
    status: "Pending",
  },
  {
    id: "SAL004",
    name: "Blush Beauty Studio",
    owner: "Demo Owner Four",
    mobile: "93000XXXXX",
    location: "Secunderabad",
    branches: 2,
    stylists: 6,
    joined: "19 Dec 2026",
    status: "Pending",
  },
  {
    id: "SAL005",
    name: "Urban Looks",
    owner: "Demo Owner Five",
    mobile: "94000XXXXX",
    location: "Ameerpet",
    branches: 1,
    stylists: 3,
    joined: "18 Dec 2026",
    status: "Suspended",
  },
  {
    id: "SAL006",
    name: "Beauty Lounge",
    owner: "Demo Owner Six",
    mobile: "95000XXXXX",
    location: "Gachibowli",
    branches: 2,
    stylists: 7,
    joined: "20 Dec 2026",
    status: "Approved",
  },
];

// Status badge colors
const getStatusClass = (status) => {
  switch (status) {
    case "Approved":
      return "confirmed";
    case "Pending":
      return "requested";
    case "Suspended":
      return "cancelled";
    default:
      return "";
  }
};

function AdminSalons() {
  const [salons, setSalons] = useState(initialSalons);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedSalon, setSelectedSalon] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [message, setMessage] = useState("");

  // Calculate salon statistics
  const totalSalons = salons.length;

  const approvedSalons = salons.filter(
    (salon) => salon.status === "Approved"
  ).length;

  const pendingSalons = salons.filter(
    (salon) => salon.status === "Pending"
  ).length;

  const suspendedSalons = salons.filter(
    (salon) => salon.status === "Suspended"
  ).length;

  const salonStats = [
    {
      title: "Total Salons",
      value: totalSalons,
      icon: "\u2702",
      color: "blue",
      description: "All registered salons",
    },
    {
      title: "Approved Salons",
      value: approvedSalons,
      icon: "\u2713",
      color: "green",
      description: "Approved businesses",
    },
    {
      title: "Pending Approvals",
      value: pendingSalons,
      icon: "\u25F7",
      color: "orange",
      description: "Awaiting admin approval",
    },
    {
      title: "Suspended Salons",
      value: suspendedSalons,
      icon: "\u26A0",
      color: "purple",
      description: "Suspended businesses",
    },
  ];

  // Search and filter
  const filteredSalons = salons.filter((salon) => {
    const searchValue = search.trim().toLowerCase();

    const matchesSearch = [
      salon.id,
      salon.name,
      salon.owner,
      salon.location,
      salon.mobile,
    ].some((value) =>
      value.toLowerCase().includes(searchValue)
    );

    const matchesStatus =
      statusFilter === "All" ||
      salon.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Reset filters
  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
  };

  // Open confirmation popup
  const requestStatusChange = (salon, newStatus, action) => {
    setMessage("");

    setConfirmAction({
      salon,
      newStatus,
      action,
    });
  };

  // Update salon status in demo data
  const updateSalonStatus = () => {
    if (!confirmAction) return;

    const { salon, newStatus } = confirmAction;

    setSalons((previousSalons) =>
      previousSalons.map((item) =>
        item.id === salon.id
          ? { ...item, status: newStatus }
          : item
      )
    );

    setSelectedSalon((previousSalon) =>
      previousSalon?.id === salon.id
        ? { ...previousSalon, status: newStatus }
        : previousSalon
    );

    setMessage(
      `${salon.name} status changed to ${newStatus}.`
    );

    setConfirmAction(null);
  };

  return (
    <div className="admin-salons-page">

      {/* PAGE HEADING */}
      <section className="admin-welcome">
        <div>
          <h1>Salon Management</h1>
          <p>
            Monitor registered salons and manage
            salon approval requests.
          </p>
        </div>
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

            <h2>{stat.value}</h2>
            <p>{stat.description}</p>
          </article>
        ))}
      </section>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="admin-success-message" role="status">
          <span>{message}</span>

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            {"\u00D7"}
          </button>
        </div>
      )}

      {/* REGISTERED SALONS */}
      <section className="admin-panel">

        <div className="admin-panel-header">
          <div>
            <h3>Registered Salons</h3>
            <p>
              Review and manage salon information
            </p>
          </div>

          <span className="admin-panel-tag">
            {filteredSalons.length} salons
          </span>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="admin-filter-bar">

          <div className="admin-search-field">
            <label htmlFor="admin-salon-search">
              Search Salons
            </label>

            <input
              id="admin-salon-search"
              type="search"
              placeholder="Search salon, owner or location..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <div className="admin-filter-field">
            <label htmlFor="admin-salon-status">
              Salon Status
            </label>

            <select
              id="admin-salon-status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="All">All Statuses</option>
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
              <option value="Suspended">Suspended</option>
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
                <th>Owner</th>
                <th>Location</th>
                <th>Branches</th>
                <th>Stylists</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredSalons.length > 0 ? (
                filteredSalons.map((salon) => (
                  <tr key={salon.id}>

                    <td>{salon.id}</td>

                    <td>
                      <div className="admin-user-name">
                        <div className="admin-user-avatar">
                          {"\u2702"}
                        </div>

                        <span>{salon.name}</span>
                      </div>
                    </td>

                    <td>{salon.owner}</td>
                    <td>{salon.location}</td>
                    <td>{salon.branches}</td>
                    <td>{salon.stylists}</td>

                    <td>
                      <span
                        className={`admin-status ${getStatusClass(
                          salon.status
                        )}`}
                      >
                        {salon.status}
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

                        {salon.status === "Pending" && (
                          <button
                            type="button"
                            className="admin-approve-button"
                            onClick={() =>
                              requestStatusChange(
                                salon,
                                "Approved",
                                "Approve"
                              )
                            }
                          >
                            Approve
                          </button>
                        )}

                        {salon.status === "Approved" && (
                          <button
                            type="button"
                            className="admin-suspend-button"
                            onClick={() =>
                              requestStatusChange(
                                salon,
                                "Suspended",
                                "Suspend"
                              )
                            }
                          >
                            Suspend
                          </button>
                        )}

                        {salon.status === "Suspended" && (
                          <button
                            type="button"
                            className="admin-approve-button"
                            onClick={() =>
                              requestStatusChange(
                                salon,
                                "Approved",
                                "Reactivate"
                              )
                            }
                          >
                            Reactivate
                          </button>
                        )}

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

        <div className="admin-table-footer">
          Showing {filteredSalons.length} of {totalSalons} salons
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
              <p>{selectedSalon.location}</p>
            </div>

            <div className="admin-user-details-grid">

              <div>
                <label>Salon ID</label>
                <p>{selectedSalon.id}</p>
              </div>

              <div>
                <label>Salon Name</label>
                <p>{selectedSalon.name}</p>
              </div>

              <div>
                <label>Owner Name</label>
                <p>{selectedSalon.owner}</p>
              </div>

              <div>
                <label>Mobile Number</label>
                <p>{selectedSalon.mobile}</p>
              </div>

              <div>
                <label>Location</label>
                <p>{selectedSalon.location}</p>
              </div>

              <div>
                <label>Registered Date</label>
                <p>{selectedSalon.joined}</p>
              </div>

              <div>
                <label>Total Branches</label>
                <p>{selectedSalon.branches}</p>
              </div>

              <div>
                <label>Total Stylists</label>
                <p>{selectedSalon.stylists}</p>
              </div>

              <div>
                <label>Salon Status</label>

                <span
                  className={`admin-status ${getStatusClass(
                    selectedSalon.status
                  )}`}
                >
                  {selectedSalon.status}
                </span>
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

      {/* STATUS CHANGE CONFIRMATION */}
      {confirmAction && (
        <div
          className="admin-modal-overlay"
          onClick={() => setConfirmAction(null)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setConfirmAction(null);
            }
          }}
        >
          <section
            className="admin-modal admin-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="salon-confirm-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3 id="salon-confirm-title">
                Confirm {confirmAction.action}
              </h3>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setConfirmAction(null)}
                aria-label="Close confirmation"
              >
                {"\u00D7"}
              </button>
            </div>

            <div className="admin-confirm-content">
              <div className="admin-confirm-icon">
                {"\u26A0"}
              </div>

              <h3>
                {confirmAction.action}{" "}
                {confirmAction.salon.name}?
              </h3>

              <p>
                Are you sure you want to change this
                salon's status to{" "}
                <strong>
                  {confirmAction.newStatus}
                </strong>
                ?
              </p>

              <p className="admin-confirm-note">
                This action affects sample data only.
              </p>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-outline-button"
                onClick={() => setConfirmAction(null)}
                autoFocus
              >
                Cancel
              </button>

              <button
                type="button"
                className={
                  confirmAction.newStatus === "Suspended"
                    ? "admin-suspend-button"
                    : "admin-approve-button"
                }
                onClick={updateSalonStatus}
              >
                Confirm {confirmAction.action}
              </button>
            </div>
          </section>
        </div>
      )}

    </div>
  );
}

export default AdminSalons;