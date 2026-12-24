import { useState } from "react";
import "./AdminLogin.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/admin/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed.");
        return;
      }

      if (!data.token || data.admin?.role !== "admin") {
        setError("Invalid Admin authentication response.");
        return;
      }

      setPassword("");

      onLogin(data.token, data.admin);

    } catch (error) {
      setError(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">

      {/* LEFT BRAND SECTION */}

      <section className="admin-login-brand">

        <div className="admin-login-brand-logo">
          R
        </div>

        <h1>Rent a Chair</h1>

        <span className="admin-login-brand-tag">
          ADMIN MANAGEMENT SYSTEM
        </span>

        <h2>
          Manage your platform with confidence.
        </h2>

        <p>
          Monitor users, manage salons, track bookings
          and oversee platform operations from one
          centralized dashboard.
        </p>

        <div className="admin-login-features">
          <div>✓ User and Salon Management</div>
          <div>✓ Booking and Payment Monitoring</div>
          <div>✓ Secure Administrator Access</div>
        </div>

        <div className="admin-login-brand-footer">
          Rent a Chair © {new Date().getFullYear()}
        </div>

      </section>

      {/* RIGHT LOGIN SECTION */}

      <section className="admin-login-form-section">

        <div className="admin-login-card">

          <div className="admin-login-icon">
            A
          </div>

          <span className="admin-login-label">
            ADMIN PORTAL
          </span>

          <h1>Welcome back!</h1>

          <p className="admin-login-subtitle">
            Sign in to access your Admin dashboard.
          </p>

          <form onSubmit={handleLogin}>

            <div className="admin-login-field">

              <label htmlFor="admin-email">
                Email Address
              </label>

              <input
                id="admin-email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                autoComplete="username"
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                disabled={loading}
                required
              />

            </div>

            <div className="admin-login-field">

              <label htmlFor="admin-password">
                Password
              </label>

              <div className="admin-password-wrapper">

                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  autoComplete="current-password"
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  disabled={loading}
                  required
                />

                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  aria-pressed={showPassword}
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>

            </div>

            {error && (
              <div
                className="admin-login-error"
                role="alert"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="admin-login-button"
              disabled={loading}
            >
              {loading
                ? "Signing in..."
                : "Sign In to Dashboard →"}
            </button>

          </form>

          <div className="admin-login-security">
            Restricted access — Authorized
            administrators only.
          </div>

        </div>

      </section>

    </div>
  );
}

export default AdminLogin;