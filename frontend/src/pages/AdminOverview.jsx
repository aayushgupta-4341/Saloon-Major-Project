import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import AdminStats from "../components/AdminStats";

function AdminOverview() {
  const { stats, reload } = useOutletContext();
  if (!stats) return <p>Loading...</p>;
  const max = Math.max(1, ...stats.week.map((d) => d.total));

  return (
    <div>
      <div className="row"><h1>Welcome, Admin!</h1><button className="btn-light btn-small" onClick={reload}>Refresh</button></div>
      <AdminStats data={{
        "Total Users": stats.users["Total Users"],
        "Total Salons": stats.salons["Total Salons"],
        "Total Bookings": stats.bookings["Total Bookings"],
        "Pending Approvals": stats.salons["Pending Approvals"],
      }} />
      <div className="dash-grid">
        <div className="card">
          <h3>Booking Overview (last 7 days)</h3>
          <div className="chart">
            {stats.week.map((d, i) => (
              <div key={i}><b>{d.total}</b><span style={{ height: (d.total / max) * 130 + 4 }} /><small>{d.day}</small></div>
            ))}
          </div>
        </div>
        <div className="card">
          <h3>Pending Salon Approvals</h3>
          {stats.pending.length === 0 && <p className="grey">No pending salons</p>}
          {stats.pending.map((s) => <p key={s._id}><strong>{s.name}</strong> <span className="grey small">{s.city}</span></p>)}
          <Link className="btn btn-small" to="/admin/salons">View Salon Management</Link>
        </div>
      </div>
      <h3>Recent Bookings</h3>
      <div className="table-box">
        <table>
          <thead><tr><th>Booking</th><th>Customer</th><th>Salon</th><th>Service</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            {stats.recent.map((b) => (
              <tr key={b._id}>
                <td>{b._id.slice(-6).toUpperCase()}</td>
                <td>{b.customer?.name}</td>
                <td>{b.salon?.name}</td>
                <td>{b.services.map((s) => s.name).join(", ")}</td>
                <td>{b.date}</td>
                <td>{b.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminOverview;
