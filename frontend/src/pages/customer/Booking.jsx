
import { useState } from "react";

function Booking({ cartItems, onBack, onBookingSuccess }) {
  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    address: "",
    appointmentDate: "",
    appointmentTime: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [bookingResult, setBookingResult] = useState(null);

  const totalAmount = cartItems.reduce(
    (total, item) => total + Number(item.price || 0),
    0
  );

  const stylistNames = [
    ...new Set(cartItems.map((item) => item.stylistName)),
  ].join(", ");

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      setMessage("Your cart is empty!");
      return;
    }

    setLoading(true);
    setMessage("");

    const bookingData = {
      ...formData,
      stylistName: stylistNames,
      services: cartItems.map((item) => ({
        serviceName: item.name,
        price: Number(item.price),
        duration: Number(item.duration),
      })),
      totalAmount,
    };

    try {
      const response = await fetch(
        "http://localhost:5000/api/bookings",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(bookingData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      setBookingResult(data.booking);
      onBookingSuccess?.();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (bookingResult) {
    return (
      <div className="booking-container">
        <h1>Booking Successful!</h1>
        <p>Your salon booking has been saved.</p>
        <h3>Booking ID: {bookingResult._id}</h3>
        <h3>Status: {bookingResult.status}</h3>
      </div>
    );
  }

  return (
    <div className="booking-container">
      <button type="button" onClick={onBack}>
        ← Back to Cart
      </button>

      <h1>Complete Your Booking</h1>
      <p>Enter your details to confirm your salon appointment.</p>

      <div className="booking-summary">
        <h3>Booking Summary</h3>
        <p>Stylist: {stylistNames}</p>

        {cartItems.map((item, index) => (
          <div key={`${item.id}-${index}`}>
            <p>{item.name}</p>
            <p>Price: ₹{item.price}</p>
            <p>Duration: {item.duration} minutes</p>
          </div>
        ))}

        <h3>Total Amount: ₹{totalAmount}</h3>
      </div>

      <form onSubmit={handleSubmit}>
        <label>Customer Name</label>
        <input
          type="text"
          name="customerName"
          placeholder="Enter your full name"
          value={formData.customerName}
          onChange={handleChange}
          required
        />

        <label>Mobile Number</label>
        <input
          type="tel"
          name="phone"
          placeholder="Enter 10 digit mobile number"
          pattern="[0-9]{10}"
          maxLength="10"
          value={formData.phone}
          onChange={handleChange}
          required
        />

        <label>Address</label>
        <textarea
          name="address"
          placeholder="Enter your complete address"
          value={formData.address}
          onChange={handleChange}
          required
        />

        <label>Appointment Date</label>
        <input
          type="date"
          name="appointmentDate"
          min={getTodayDate()}
          value={formData.appointmentDate}
          onChange={handleChange}
          required
        />

        <label>Appointment Time</label>
        <input
          type="time"
          name="appointmentTime"
          value={formData.appointmentTime}
          onChange={handleChange}
          required
        />

        {message && <p>{message}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Confirming..." : "Confirm Booking"}
        </button>
      </form>
    </div>
  );
}

export default Booking;
