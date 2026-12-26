import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";

function AdminUsers() {
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [verified, setVerified] = useState("");
  const [page, setPage] = useState(1);

  async function loadUsers() {
    try {
      setUsers((await api.get("/admin/users")).data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setUsers([]);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function changeStatus(user) {
    try {
      await api.put("/admin/users/" + user._id + "/status", { status: user.status === "active" ? "suspended" : "active" });
      toast.success("User updated");
      loadUsers();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (users === null) return <p>Loading...</p>;

  const text = search.toLowerCase();
  const shown = users
    .filter((u) => !role || u.role === role)
    .filter((u) => !verified || String(!!u.isVerified) === verified)
    .filter((u) => !text || (u.name + " " + u.mobile).toLowerCase().includes(text));

  const pages = Math.max(1, Math.ceil(shown.length / 10));
  const current = Math.min(page, pages);

  return (
    <div>
      <h1>Users</h1>
      <div className="row" style={{ marginBottom: 12 }}>
        <input className="inline-input" placeholder="Search name or mobile" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="inline-input" value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="customer">Customers</option>
          <option value="stylist">Stylists</option>
          <option value="owner">Salon owners</option>
          <option value="admin">Admins</option>
        </select>
        <select className="inline-input" value={verified} onChange={(e) => setVerified(e.target.value)} aria-label="Filter by verification">
          <option value="">All verification</option>
          <option value="true">Verified</option>
          <option value="false">Unverified</option>
        </select>
        <button className="btn-light btn-small" onClick={() => { setSearch(""); setRole(""); setVerified(""); setPage(1); }}>Reset Filters</button>
        <span className="grey small">{shown.length} users</span>
      </div>
      <div className="table-box">
        <table>
          <thead>
            <tr><th>Name</th><th>Mobile</th><th>Role</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {shown.slice((current - 1) * 10, current * 10).map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.mobile}</td>
                <td>{user.role}</td>
                <td>{user.status}</td>
                <td>
                  {user.role !== "admin" && (
                    <button className="btn-light btn-small" onClick={() => changeStatus(user)}>
                      {user.status === "active" ? "Suspend" : "Activate"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn-light btn-small" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
        <span>Page {current} of {pages}</span>
        <button className="btn-light btn-small" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
      </div>
    </div>
  );
}

export default AdminUsers;
