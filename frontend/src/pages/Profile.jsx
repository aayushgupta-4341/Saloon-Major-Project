import { useEffect, useState } from "react";
import "../styles/Profile.css";

const API_URL = `${import.meta.env.VITE_API_URL}/api/profile`;

function Profile({
  token,
  onProfileLoaded,
  onEdit,
  onLogout,
  onBack,
}) {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch authenticated customer profile
  useEffect(() => {
    const controller = new AbortController();

    const fetchProfile = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch profile"
          );
        }

        if (!data.customer) {
          throw new Error("Customer details not found");
        }

        if (!controller.signal.aborted) {
          setCustomer(data.customer);

          // Share customer details with App.jsx
          onProfileLoaded?.(data.customer);
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => controller.abort();
  }, [token, onProfileLoaded]);

  return (
    <div className="salon-profile-container">
      <div className="salon-profile-card">
        <button
          type="button"
          className="salon-text-button"
          onClick={onBack}
          disabled={loading}
        >
          ← Back to Home
        </button>

        <h1>My Profile</h1>

        <p className="salon-profile-subtitle">
          View and manage your personal details
        </p>

        {loading && (
          <p>Loading profile...</p>
        )}

        {error && (
          <p className="salon-profile-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && customer && (
          <>
            <div className="salon-profile-avatar">
              {customer.name.charAt(0).toUpperCase()}
            </div>

            <h2 className="salon-profile-name">
              {customer.name}
            </h2>

            <p className="salon-profile-role">
              Customer
            </p>

            <div className="salon-profile-details">
              <div className="salon-profile-field">
                <label>Full Name</label>
                <p>{customer.name}</p>
              </div>

              <div className="salon-profile-field">
                <label>Mobile Number</label>
                <p>+91 {customer.mobileNumber}</p>
              </div>

              <div className="salon-profile-field">
                <label>Age</label>
                <p>{customer.age}</p>
              </div>

              <div className="salon-profile-field">
                <label>Gender</label>
                <p>{customer.gender}</p>
              </div>

              <div className="salon-profile-field">
                <label>Location</label>
                <p>
                  {customer.location || "Not provided"}
                </p>
              </div>

              <div className="salon-profile-field">
                <label>Account Status</label>
                <p>
                  {customer.isVerified
                    ? "Verified"
                    : "Not verified"}
                </p>
              </div>
            </div>

            <button
              className="salon-profile-button"
              onClick={() => onEdit(customer)}
            >
              Edit Profile
            </button>
          </>
        )}

        <button
          className="salon-logout-button"
          onClick={onLogout}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Profile;