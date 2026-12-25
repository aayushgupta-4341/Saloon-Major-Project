import { useState } from "react";
import "../styles/Auth.css";

const API_URL = `${import.meta.env.VITE_API_URL}/api/auth`;

function OTPLogin({ onSignup, onLogin, onBack }) {
  const [mobileNumber, setMobileNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [demoOTP, setDemoOTP] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Send OTP
  const sendOTP = async () => {
    setError("");
    setMessage("");

    // Mobile number validation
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
        body: JSON.stringify({
          mobileNumber,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to request OTP"
        );
      }

      setOtpSent(true);
      setOtp("");

      // Display OTP directly on the website in demo mode
      setDemoOTP(data.demoOTP || "");

      setMessage(
        data.message || "OTP requested successfully"
      );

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

    // OTP validation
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
        throw new Error(
          data.message || "OTP verification failed"
        );
      }

      // New customer: Continue to signup
      if (data.isNewCustomer) {
        if (!data.signupToken) {
          throw new Error(
            "Signup verification failed. Please verify OTP again."
          );
        }

        setDemoOTP("");
        onSignup(mobileNumber, data.signupToken);

      } else {
        // Existing customer: Login
        if (!data.token) {
          throw new Error(
            "Login failed. Please try again."
          );
        }

        setDemoOTP("");
        onLogin(data.token);
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Change mobile number
  const changeMobileNumber = () => {
    setOtpSent(false);
    setOtp("");
    setDemoOTP("");
    setMessage("");
    setError("");
  };

  return (
    <div className="salon-auth-container">
      <div className="salon-auth-card">

        <button
  type="button"
  className="salon-text-button"
  onClick={onBack}
  disabled={loading}
>
  ← Back to Home
</button>

<h1>Welcome</h1>

        <p className="salon-auth-subtitle">
          Login or create your account
        </p>

        <label htmlFor="login-mobile">
          Mobile Number
        </label>

        <div className="salon-mobile-input">
          <span>+91</span>

          <input
            id="login-mobile"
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
            {/* Display generated demo OTP */}
            {demoOTP && (
              <div className="salon-demo-otp">
                <p>Your  OTP</p>

                <strong>{demoOTP}</strong>

                <small>
                  Enter this OTP below to continue
                </small>
              </div>
            )}

            <label htmlFor="login-otp">
              Enter OTP
            </label>

            <input
              id="login-otp"
              className="salon-auth-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="Enter 4-digit OTP"
              maxLength={4}
              value={otp}
              disabled={loading}
              onChange={(e) =>
                setOtp(
                  e.target.value.replace(/\D/g, "")
                )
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
              onClick={changeMobileNumber}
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