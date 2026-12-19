import { useState } from "react";
import "../styles/Auth.css";

const API_URL = "http://localhost:5000/api/auth";

function Signup({ mobileNumber, onLogin, onBack }) {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Customer registration
  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    // Name validation
    if (!/^[A-Za-z ]{3,40}$/.test(name.trim())) {
      setError("Name must contain 3 to 40 letters");
      return;
    }

    // Age validation
    if (
      age === "" ||
      !Number.isInteger(Number(age)) ||
      Number(age) < 1 ||
      Number(age) > 146
    ) {
      setError("Age must be between 1 and 146");
      return;
    }

    // Gender validation
    if (!["Male", "Female", "Other"].includes(gender)) {
      setError("Please select a valid gender");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          mobileNumber,
          age: Number(age),
          gender,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      // Registration successful
      onLogin(data.token);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="salon-auth-container">
      <div className="salon-auth-card">

        <h1>Create Account</h1>

        <p className="salon-auth-subtitle">
          Complete your profile to get started
        </p>

        <form onSubmit={handleSignup}>

          <label htmlFor="signup-mobile">
            Mobile Number
          </label>

          <div className="salon-mobile-input">
            <span>+91</span>

            <input
              id="signup-mobile"
              type="tel"
              value={mobileNumber}
              readOnly
            />
          </div>

          <p className="salon-success">
            Mobile number verified
          </p>

          <label htmlFor="signup-name">
            Full Name
          </label>

          <input
            id="signup-name"
            className="salon-auth-input"
            type="text"
            placeholder="Enter your full name"
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label htmlFor="signup-age">
            Age
          </label>

          <input
            id="signup-age"
            className="salon-auth-input"
            type="number"
            placeholder="Enter your age"
            value={age}
            min={1}
            max={146}
            onChange={(e) => setAge(e.target.value)}
            required
          />

          <label htmlFor="signup-gender">
            Gender
          </label>

          <select
            id="signup-gender"
            className="salon-auth-input"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            required
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>

          {error && (
            <p className="salon-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="salon-auth-button"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>

          <button
            type="button"
            className="salon-text-button"
            onClick={onBack}
            disabled={loading}
          >
            Back to Login
          </button>

        </form>
      </div>
    </div>
  );
}

export default Signup;