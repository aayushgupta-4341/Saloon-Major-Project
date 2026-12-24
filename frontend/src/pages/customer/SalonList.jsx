import { useState, useEffect } from "react";
import StylistList from "./StylistList";

const API_URL = import.meta.env.VITE_API_URL;

function SalonList({ cart, setCart }) {
  const [salons, setSalons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSalon, setSelectedSalon] = useState(null);
  const [showStylists, setShowStylists] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/salons`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch salons");
        return res.json();
      })
      .then((data) => setSalons(data.data || []))
      .catch((err) => {
        console.error("Error fetching salons:", err);
        setError("Unable to load salons.");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading salons...</p>;
  if (error) return <p>{error}</p>;

  if (showStylists && selectedSalon) {
    return (
      <section className="salon-section">
        <button
          className="back-salon-btn"
          onClick={() => setShowStylists(false)}
        >
          ← Back to Salon Details
        </button>

        <h2>Stylists at {selectedSalon.name}</h2>

        <StylistList
          category="All"
          salonId={selectedSalon._id}
          cart={cart}
          setCart={setCart}
        />
      </section>
    );
  }

  return (
    <section className="salon-section">
      <p className="section-label">OUR SALONS</p>
      <h2>Explore Salons</h2>

      <div className="salon-list">
        {salons.length > 0 ? (
          salons.map((salon) => (
            <div className="salon-card" key={salon._id}>
              <h3>{salon.name}</h3>
              <p>{salon.address}</p>
              <p>⭐ {salon.rating || "New"}</p>

              <button onClick={() => setSelectedSalon(salon)}>
                View Details
              </button>
            </div>
          ))
        ) : (
          <p>No salons available.</p>
        )}
      </div>

      {selectedSalon && (
        <div className="salon-details">
          <h2>{selectedSalon.name}</h2>
          <p>Address: {selectedSalon.address}</p>
          <p>Phone: {selectedSalon.phone}</p>
          <p>Description: {selectedSalon.description}</p>
          <p>⭐ {selectedSalon.rating}</p>

          <button onClick={() => setShowStylists(true)}>
            Choose a Stylist
          </button>

          <button onClick={() => setSelectedSalon(null)}>
            Close Details
          </button>
        </div>
      )}
    </section>
  );
}

export default SalonList;