import "./App.css";

import { useState } from "react";

const stylist = {
  name: "Priya Sharma",
  role: "Senior Hair Stylist",
  experience: "5 Years",
  specialization: ["Hair Styling", "Hair Coloring"],
  rating: "4.8",
  reviews: "120 Reviews",
  about: "Professional hairstylist with 5 years of experience.",
  certifications: ["Professional Hair Styling", "Advanced Hair Coloring"],
  professionalGallery: ["💇‍♀️", "🎨", "💄"],
};
const services = [
  { name: "Hair Cut", price: "₹300", duration: "30 mins", icon: "✂️" },
  { name: "Hair Coloring", price: "₹1,500", duration: "90 mins", icon: "🎨" },
  { name: "Facial", price: "₹800", duration: "60 mins", icon: "✨" },
  { name: "Bridal Makeup", price: "₹5,000", duration: "120 mins", icon: "💄" },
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
  const [showCertifications, setShowCertifications] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  console.log("Selected Salon:", selectedSalon);
  return (
    <div className="salon-app">
      <header className="navbar">
        <h2>
          GLOW<span>UP.</span>
        </h2>
        <nav>
          <a href="#profile">Stylist</a>
          <a href="#services">Services</a>
          <a href="#gallery">Gallery</a>
        </nav>
      </header>

      <main className="container">
        <p className="breadcrumb">Home / Stylists / Profile</p>
        <section className="profile-card" id="profile">
          <div className="profile-avatar">PS</div>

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
            <button
              type="button"
              onClick={() => setShowCertifications(!showCertifications)}
            >
              Certifications
            </button>

            {showCertifications && (
              <ul>
                {stylist.certifications.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            <button type="button" onClick={() => setShowGallery(!showGallery)}>
              Professional Gallery
            </button>

            {showGallery && (
              <div className="gallery-grid">
                {stylist.professionalGallery.map((photo, index) => (
                  <div className="gallery-item" key={index}>
                    <div className="gallery-placeholder">{photo}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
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
                <div className="service-icon">{service.icon}</div>
                <h3>{service.name}</h3>
                <p>{service.duration}</p>
                <div className="service-bottom">
                  <strong>{service.price}</strong>
                  <button type="button">View</button>
                </div>
              </div>
            ))}
          </div>
        </section>
        \
        <section id="gallery" className="section">
          <h2>My Gallery</h2>
          <p>Explore some of our stylist's work</p>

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
        <section id="salons" className="section">
          <h2>Our Salons</h2>
          <p>Explore our available salon branches</p>

          <div className="service-grid">
            {salons.map((salon) => (
              <div className="service-card" key={salon.name}>
                <div className="service-icon">{salon.image}</div>
                <h3>{salon.name}</h3>
                <p>{salon.location}</p>
                <p>★ {salon.rating}</p>
                <div className="salon-details">
                  <p>📍 {salon.address}</p>
                  <p>🕒 {salon.timings}</p>
                  <button type="button" onClick={() => setSelectedSalon(salon)}>
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
        {selectedSalon && (
          <section className="section salon-detail-view">
            <h2>{selectedSalon.name}</h2>
            <p>Address: {selectedSalon.address}</p>
            <p>Timings: {selectedSalon.timings}</p>
            <p>Rating: {selectedSalon.rating}</p>
            <p>{selectedSalon.description}</p>
            <p>📞 {selectedSalon.phone}</p>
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
            <button type="button" className="pay-btn">
              Proceed to Pay
            </button>
            <button type="button" onClick={() => setSelectedSalon(null)}>
              Close Details
            </button>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
