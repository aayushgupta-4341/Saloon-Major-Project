import { useState } from "react";
import "../styles/Auth.css";

const API_URL = "http://localhost:5000/api/auth";

function OTPLogin({ onSignup, onLogin }) {
  const [mobileNumber, setMobileNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Send OTP
  const sendOTP = async () => {
    setError("");
    setMessage("");

    if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
      setError("Enter a valid 10-digit mobile number");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ mobileNumber }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setOtpSent(true);
      setOtp("");
      setMessage("OTP generated successfully");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const verifyOTP = async () => {
    setError("");
    setMessage("");

    if (!/^\d{4}$/.test(otp)) {
      setError("Enter a valid 4-digit OTP");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mobileNumber,
          otp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      if (data.isNewCustomer) {
        onSignup(mobileNumber);
      } else {
        onLogin(data.token);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="salon-auth-container">
      <div className="salon-auth-card">

        <h1>Welcome</h1>

        <p className="salon-auth-subtitle">
          Login or create your account
        </p>

        <label>Mobile Number</label>

        <div className="salon-mobile-input">
          <span>+91</span>

          <input
            type="tel"
            placeholder="Enter mobile number"
            value={mobileNumber}
            maxLength={10}
            disabled={otpSent || loading}
            onChange={(e) =>
              setMobileNumber(
                e.target.value.replace(/\D/g, "")
              )
            }
          />
        </div>

        {!otpSent && (
          <button
            className="salon-auth-button"
            onClick={sendOTP}
            disabled={loading}
          >
            {loading ? "Please wait..." : "Send OTP"}
          </button>
        )}

        {otpSent && (
          <>
            <label>Enter OTP</label>

            <input
              className="salon-auth-input"
              type="text"
              inputMode="numeric"
              placeholder="Enter 4-digit OTP"
              maxLength={4}
              value={otp}
              disabled={loading}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, ""))
              }
            />

            <button
              className="salon-auth-button"
              onClick={verifyOTP}
              disabled={loading}
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>

            <button
              className="salon-text-button"
              onClick={sendOTP}
              disabled={loading}
            >
              Resend OTP
            </button>

            <button
              className="salon-text-button"
              disabled={loading}
              onClick={() => {
                setOtpSent(false);
                setOtp("");
                setMessage("");
                setError("");
              }}
            >
              Change Mobile Number
            </button>
          </>
        )}

        {error && (
          <p className="salon-error" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p className="salon-success" role="status">
            {message}
          </p>
        )}

      </div>
    </div>
  );
}

export default OTPLogin;