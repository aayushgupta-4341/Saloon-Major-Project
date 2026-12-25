import { useState } from "react";
import "../styles/Profile.css";

const API_URL = `${import.meta.env.VITE_API_URL}/api/profile`;

function EditProfile({ customer, token, onSave, onBack }) {
  const [name, setName] = useState(customer.name);
  const [age, setAge] = useState(customer.age);
  const [gender, setGender] = useState(customer.gender);
  const [location, setLocation] = useState(
    customer.location || ""
  );

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Update customer profile
  const handleUpdate = async (e) => {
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

    // Location validation
    if (location.trim().length > 100) {
      setError("Location cannot exceed 100 characters");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          name: name.trim(),
          age: Number(age),
          gender,
          location: location.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      onSave(data.customer);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="salon-profile-container">
      <div className="salon-profile-card">

        <h1>Edit Profile</h1>

        <p className="salon-profile-subtitle">
          Update your personal information
        </p>

        <form
          className="salon-profile-form"
          onSubmit={handleUpdate}
        >

          <label htmlFor="edit-name">
            Full Name
          </label>

          <input
            id="edit-name"
            type="text"
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label htmlFor="edit-mobile">
            Mobile Number
          </label>

          <input
            id="edit-mobile"
            type="tel"
            value={`+91 ${customer.mobileNumber}`}
            readOnly
          />

          <label htmlFor="edit-age">
            Age
          </label>

          <input
            id="edit-age"
            type="number"
            value={age}
            min={1}
            max={146}
            onChange={(e) => setAge(e.target.value)}
            required
          />

          <label htmlFor="edit-gender">
            Gender
          </label>

          <select
            id="edit-gender"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            required
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>

          <label htmlFor="edit-location">
            Location
          </label>

          <textarea
            id="edit-location"
            placeholder="Enter your location"
            value={location}
            maxLength={100}
            rows={3}
            onChange={(e) => setLocation(e.target.value)}
          />

          {error && (
            <p
              className="salon-profile-error"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="salon-profile-button"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>

          <button
            type="button"
            className="salon-logout-button"
            onClick={onBack}
            disabled={loading}
          >
            Cancel
          </button>

        </form>
      </div>
    </div>
  );
}

export default EditProfile;