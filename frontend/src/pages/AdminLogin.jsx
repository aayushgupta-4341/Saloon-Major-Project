import { useState } from "react";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await api.post("/auth/admin-login", { email, password });
      window.location.href = "/admin";
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <div className="admin-login">
      <div className="admin-login-side">
        <h1>Rent a Chair</h1>
        <h2>Manage your platform with confidence.</h2>
        <p>✓ User and Salon Management</p>
        <p>✓ Booking and Payment Monitoring</p>
        <p>✓ Secure Administrator Access</p>
      </div>
      <form className="card" onSubmit={handleSubmit}>
        <h2>Welcome back!</h2>
        <label>Email Address<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type={show ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button type="button" className="btn-light btn-small" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"} password</button>
        <button className="btn btn-block">Sign In to Dashboard</button>
        <p className="grey small center">Authorized administrators only.</p>
      </form>
    </div>
  );
}

export default AdminLogin;
