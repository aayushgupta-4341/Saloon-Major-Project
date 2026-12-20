import { useState, useEffect } from "react";
import "./App.css";

const stylist = {
  name: "Priya Sharma",
  role: "Senior Hair Stylist",
  experience: "5 Years Experience",
  specialization: ["Hair Styling", "Hair Coloring"],
  rating: "4.8",
  reviews: "120 Reviews",
  about:
    "Professional hairstylist passionate about creating beautiful looks and providing the best salon experience.",
  certifications: ["Professional Hair Styling", "Advanced Hair Coloring"],
  gallery: ["💇‍♀️", "🎨", "💄"],
};

const services = [
  {
    name: "Hair Cut",
    price: "₹300",
    duration: "30 mins",
    icon: "✂️",
    description: "Professional haircut and styling.",
  },
  {
    name: "Hair Coloring",
    price: "₹1,500",
    duration: "90 mins",
    icon: "🎨",
    description: "Hair coloring with professional care.",
  },
  {
    name: "Facial",
    price: "₹800",
    duration: "60 mins",
    icon: "✨",
    description: "Refreshing facial beauty treatment.",
  },
  {
    name: "Bridal Makeup",
    price: "₹5,000",
    duration: "120 mins",
    icon: "💄",
    description: "Professional bridal makeup service.",
  },
];

const salons = [
  {
    name: "Glow Beauty Salon",
    location: "Chennai",
    rating: "4.8",
    image: "💇‍♀️",
    address: "Chennai, Tamil Nadu",
    timings: "9:00 AM - 9:00 PM",
    description:
      "Professional salon offering hair styling, beauty and bridal services.",
    phone: "+91 98765 43210",
    services: ["Hair Cut", "Hair Coloring", "Facial", "Bridal Makeup"],
    gallery: ["💇‍♀️", "🎨", "💄"],
  },
  {
    name: "Style Studio",
    location: "Coimbatore",
    rating: "4.7",
    image: "✨",
    address: "Coimbatore, Tamil Nadu",
    timings: "10:00 AM - 8:00 PM",
    description:
      "Professional salon offering hair styling, beauty and bridal services.",
    phone: "+91 98765 43210",
    services: ["Hair Cut", "Hair Coloring", "Facial", "Bridal Makeup"],
    gallery: ["💇‍♀️", "🎨", "💄"],
  },
  {
    name: "Royal Makeover",
    location: "Erode",
    rating: "4.9",
    image: "💄",
    address: "Erode, Tamil Nadu",
    timings: "9:00 AM - 8:00 PM",
    description:
      "Professional salon offering hair styling, beauty and bridal services.",
    phone: "+91 98765 43210",
    services: ["Hair Cut", "Hair Coloring", "Facial", "Bridal Makeup"],
    gallery: ["💇‍♀️", "🎨", "💄"],
  },
];

function App() {
  const [selectedSalon, setSelectedSalon] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [cart, setCart] = useState([]);
  const [showCertifications, setShowCertifications] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [showPaymentNotice, setShowPaymentNotice] = useState(false);
  const [stylist, setStylist] = useState(null);
  const [stylists, setStylists] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStylist = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/stylists");

        if (!response.ok) {
          throw new Error("Failed to fetch stylist data");
        }

        const result = await response.json();

        if (result.data.length > 0) {
          setStylists(result.data);
          setStylist(result.data[0]);
          setServices(result.data[0].services);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStylist();
  }, []);
  if (loading) {
    return <div className="container">Loading stylist...</div>;
  }

  if (error) {
    return <div className="container">Error: {error}</div>;
  }

  if (!stylist) {
    return <div className="container">No stylist found.</div>;
  }
  return (
    <div className="salon-app">
      <header className="navbar">
        <a href="#home" className="brand">
          GLOW<span>UP.</span>
        </a>

        <nav>
          <a href="#profile">Stylist</a>
          <a href="#services">Services</a>
          <a href="#cart">Cart ({cart.length})</a>
          <a href="#gallery">Gallery</a>
          <a href="#salons">Salons</a>
        </nav>
      </header>

      <main className="container" id="home">
        <p className="breadcrumb">Home / Stylists / Profile</p>
        {/* Stylist List */}
        <section className="section" id="stylist-list">
          <div className="section-heading">
            <div>
              <h2>Our Stylists</h2>
              <p>Choose your preferred professional stylist</p>
            </div>
          </div>

          <div className="service-grid">
            {stylists.map((item) => (
              <div
                className={`service-card ${
                  stylist._id === item._id ? "selected-stylist" : ""
                }`}
                key={item._id}
              >
                <div className="service-icon">💇‍♀️</div>
                <h3>{item.name}</h3>
                <p>{item.role}</p>
                <p>{item.experience}</p>
                <p className="rating">
                  ★ {item.rating} ({item.reviews} Reviews)
                </p>
                <button
                  type="button"
                  className="view-details-btn"
                  onClick={() => {
                    console.log("Selected stylist:", item.name);
                    setStylist(item);
                    setServices(item.services || []);
                    setSelectedService(null);
                    setShowCertifications(false);
                    setShowGallery(false);
                  }}
                >
                  View Details →
                </button>
              </div>
            ))}
          </div>
        </section>
        {/* Stylist Profile */}
        <section className="profile-card" id="profile">
          <div className="profile-avatar">
            {stylist.name
              .split(" ")
              .map((word) => word[0])
              .join("")
              .toUpperCase()}
          </div>
          <div className="profile-info">
            <span className="available">● Available</span>
            <h1>{stylist.name}</h1>
            <h3>{stylist.role}</h3>

            <p>{stylist.experience}</p>

            <p>
              <strong>Specialization:</strong>{" "}
              {stylist.specialization.join(", ")}
            </p>

            <p className="rating">
              ★ {stylist.rating} ({stylist.reviews})
            </p>

            <p>{stylist.about}</p>

            <div className="profile-actions">
              <button
                type="button"
                onClick={() => setShowCertifications(!showCertifications)}
              >
                {showCertifications ? "Hide Certifications" : "Certifications"}
              </button>

              <button
                type="button"
                onClick={() => setShowGallery(!showGallery)}
              >
                {showGallery ? "Hide Gallery" : "Professional Gallery"}
              </button>
            </div>

            {showCertifications && (
              <div className="extra-content">
                <h3>Certifications</h3>
                <ul>
                  {stylist.certifications.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {showGallery && (
              <div className="extra-content">
                <h3>Professional Gallery</h3>
                <div className="gallery-grid">
                  {stylist.professionalGallery?.length > 0 ? (
                    stylist.professionalGallery.map((image, index) => (
                      <div className="gallery-item" key={index}>
                        <img src={image} alt={`Gallery ${index + 1}`} />
                      </div>
                    ))
                  ) : (
                    <p>No gallery photos available yet.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Services */}
        <section id="services" className="section">
          <div className="section-heading">
            <div>
              <h2>My Services</h2>
              <p>Explore services offered by this stylist</p>
            </div>
          </div>

          <div className="service-grid">
            {services.map((service) => (
              <div className="service-card" key={service.name}>
                <div className="service-icon">
                  {service.name === "Hair Cut"
                    ? "✂️"
                    : service.name === "Hair Coloring"
                      ? "🎨"
                      : service.name === "Facial"
                        ? "✨"
                        : "💄"}
                </div>
                <h3>{service.name}</h3>
                <p>{service.duration}</p>

                <div className="service-bottom">
                  <strong>
                    ₹{Number(service.price).toLocaleString("en-IN")}
                  </strong>
                  <button
                    type="button"
                    onClick={() => setSelectedService(service)}
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCart((prevCart) => [...prevCart, service]);
                      alert(`${service.name} added to cart!`);
                    }}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>

          {selectedService && (
            <div className="detail-card">
              <h3>{selectedService.name}</h3>
              <p>
                {selectedService.description ||
                  `${selectedService.name} service by a professional stylist.`}
              </p>
              <p>Duration: {selectedService.duration}</p>
              <h3>₹{Number(selectedService.price).toLocaleString("en-IN")}</h3>
              <button type="button" onClick={() => setSelectedService(null)}>
                Close
              </button>
            </div>
          )}
        </section>
        {/* Cart Section */}
        <section id="cart" className="section">
          <div className="section-heading">
            <div>
              <h2>My Cart ({cart.length})</h2>
              <p>Your selected salon services</p>
            </div>
          </div>

          {cart.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <div className="service-grid">
              {cart.map((item, index) => (
                <div className="service-card" key={index}>
                  <h3>{item.name}</h3>
                  <p>{item.duration}</p>
                  <strong>₹{Number(item.price).toLocaleString("en-IN")}</strong>

                  <button
                    type="button"
                    onClick={() =>
                      setCart((prevCart) =>
                        prevCart.filter((_, i) => i !== index),
                      )
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          <h3>
            Total: ₹
            {cart
              .reduce((total, item) => total + Number(item.price), 0)
              .toLocaleString("en-IN")}
          </h3>
        </section>
        {/* Stylist Gallery */}
        <section id="gallery" className="section">
          <div className="section-heading">
            <div>
              <h2>My Gallery</h2>
              <p>Explore some of our stylist's work</p>
            </div>
          </div>

          <div className="gallery-grid">
            <div className="gallery-item">
              <div className="gallery-placeholder">💇‍♀️</div>
              <h3>Hair Styling</h3>
            </div>

            <div className="gallery-item">
              <div className="gallery-placeholder">🎨</div>
              <h3>Hair Coloring</h3>
            </div>

            <div className="gallery-item">
              <div className="gallery-placeholder">💄</div>
              <h3>Bridal Makeup</h3>
            </div>
          </div>
        </section>

        {/* Salon List */}
        <section id="salons" className="section">
          <div className="section-heading">
            <div>
              <h2>Our Salons</h2>
              <p>Explore our available salon branches</p>
            </div>
          </div>

          <div className="service-grid salon-grid">
            {salons.map((salon) => (
              <div className="service-card salon-card" key={salon.name}>
                <div className="service-icon">{salon.image}</div>
                <h3>{salon.name}</h3>
                <p>📍 {salon.location}</p>
                <p className="rating">★ {salon.rating}</p>

                <div className="salon-details">
                  <p>{salon.address}</p>
                  <p>🕒 {salon.timings}</p>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSalon(salon);
                      setShowPaymentNotice(false);
                    }}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Selected Salon Details */}
        {selectedSalon && (
          <section className="section salon-detail-view">
            <h2>{selectedSalon.name}</h2>

            <p>
              <strong>Address:</strong> {selectedSalon.address}
            </p>
            <p>
              <strong>Timings:</strong> {selectedSalon.timings}
            </p>
            <p>
              <strong>Rating:</strong> ★ {selectedSalon.rating}
            </p>
            <p>{selectedSalon.description}</p>
            <p>
              <strong>Phone:</strong> {selectedSalon.phone}
            </p>

            <h3>Available Services</h3>
            <ul>
              {selectedSalon.services.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>

            <h3>Salon Gallery</h3>
            <div className="gallery-grid">
              {selectedSalon.gallery.map((photo, index) => (
                <div className="gallery-item" key={index}>
                  <div className="gallery-placeholder">{photo}</div>
                </div>
              ))}
            </div>

            <div className="detail-actions">
              <button
                type="button"
                className="pay-btn"
                onClick={() => setShowPaymentNotice(true)}
              >
                Proceed to Pay
              </button>

              <button
                type="button"
                className="close-btn"
                onClick={() => {
                  setSelectedSalon(null);
                  setShowPaymentNotice(false);
                }}
              >
                Close Details
              </button>
            </div>

            {showPaymentNotice && (
              <p className="payment-notice">
                Payment gateway integration is pending.
              </p>
            )}
          </section>
        )}
      </main>

      <footer className="footer">
        <p>© 2026 GLOWUP. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
