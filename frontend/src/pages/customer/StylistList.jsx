import { useState, useEffect } from "react";

function StylistList({ category, salonId, cart, setCart }) {
  const [search, setSearch] = useState("");
  const [selectedExperience, setSelectedExperience] = useState("All");
  const [sortBy, setSortBy] = useState("rating");
  const [stylists, setStylists] = useState([]);
  const [selectedStylist, setSelectedStylist] = useState(null);

  useEffect(() => {
    let url = "http://localhost:5000/api/stylists";

    if (salonId) {
      url += `?salonId=${salonId}`;
    }

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setStylists(data.data || []);
      })
      .catch((error) => {
        console.error("Error fetching stylists:", error);
      });
  }, [salonId]);

  const filteredStylists = stylists.filter((stylist) => {
    const matchesCategory =
      !category || category === "All" || stylist.category === category;

    const matchesSearch =
      stylist.name.toLowerCase().includes(search.toLowerCase()) ||
      (stylist.specialization || [])
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

    const experienceYears = parseInt(stylist.experience) || 0;

    const matchesExperience =
      selectedExperience === "All" ||
      (selectedExperience === "0-3" && experienceYears <= 3) ||
      (selectedExperience === "3-5" &&
        experienceYears > 3 &&
        experienceYears <= 5) ||
      (selectedExperience === "5+" && experienceYears > 5);

    return matchesCategory && matchesSearch && matchesExperience;
  });

  const sortedStylists = [...filteredStylists].sort((a, b) => {
    if (sortBy === "rating") {
      return parseFloat(b.rating) - parseFloat(a.rating);
    }

    if (sortBy === "experience") {
      return parseInt(b.experience) - parseInt(a.experience);
    }

    return 0;
  });

  return (
    <section className="stylist-section" id="stylists">
      <p className="section-label">OUR PROFESSIONALS</p>
      <h2>{category === "All" ? "Available" : category} Stylists</h2>
      <p>Choose from our experienced beauty professionals.</p>

      <div className="search-box">
        <input
          type="text"
          placeholder="Search stylist or service..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="filter-box">
        <label htmlFor="sortBy">Sort By: </label>
        <select
          id="sortBy"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="rating">Highest Rated</option>
          <option value="experience">Most Experienced</option>
        </select>

        <label htmlFor="experience">Experience: </label>
        <select
          id="experience"
          value={selectedExperience}
          onChange={(e) => setSelectedExperience(e.target.value)}
        >
          <option value="All">All Experience</option>
          <option value="0-3">0-3 Years</option>
          <option value="3-5">3-5 Years</option>
          <option value="5+">5+ Years</option>
        </select>
      </div>

      <div className="stylist-list">
        {sortedStylists.length > 0 ? (
          sortedStylists.map((stylist) => (
            <div className="stylist-card" key={stylist._id}>
              <h3>{stylist.name}</h3>
              <p>
                {stylist.category} - {stylist.subcategory}
              </p>
              <p>Experience: {stylist.experience}</p>
              <p>
                ⭐ {stylist.rating} ({stylist.reviews} reviews)
              </p>
              <button onClick={() => setSelectedStylist(stylist)}>
                View Profile
              </button>
            </div>
          ))
        ) : (
          <p>No stylists found for this salon.</p>
        )}
      </div>

      {selectedStylist && (
        <div className="stylist-profile">
          <h2>{selectedStylist.name}</h2>
          <p>{selectedStylist.role}</p>
          <p>Experience: {selectedStylist.experience}</p>
          <p>Category: {selectedStylist.category}</p>
          <p>
            Specialization: {(selectedStylist.specialization || []).join(", ")}
          </p>
          <p>Rating: ⭐ {selectedStylist.rating}</p>
          <p>About: {selectedStylist.about}</p>

          <h3>Professional Gallery</h3>
          <div className="professional-gallery">
            {(selectedStylist.professionalGallery || []).length > 0 ? (
              selectedStylist.professionalGallery.map((photo, index) => (
                <img
                  key={index}
                  src={photo}
                  alt={`${selectedStylist.name} work ${index + 1}`}
                />
              ))
            ) : (
              <p>No gallery photos available yet.</p>
            )}
          </div>

          <h3>Certifications</h3>
          {(selectedStylist.certifications || []).map((item, index) => (
            <p key={index}>{item}</p>
          ))}

          <h3>Services</h3>
          {(selectedStylist.services || []).map((service, index) => (
            <div className="service-item" key={index}>
              <p>
                {service.name} - ₹{service.price} - {service.duration}
              </p>
              <button
                onClick={() =>
                  setCart((prevCart) => [
                    ...prevCart,
                    {
                      ...service,
                      stylistName: selectedStylist.name,
                      stylistId: selectedStylist._id,
                    },
                  ])
                }
              >
                Add to Cart
              </button>
            </div>
          ))}

          <button onClick={() => setSelectedStylist(null)}>
            Close Profile
          </button>
        </div>
      )}

      <div className="cart-section" id="cart">
        <h2>My Cart</h2>
        {cart.length > 0 ? (
          cart.map((item, index) => (
            <div className="cart-item" key={index}>
              <p>
                {item.name} - ₹{item.price}
              </p>
              <button
                onClick={() =>
                  setCart((prevCart) => prevCart.filter((_, i) => i !== index))
                }
              >
                Remove
              </button>
            </div>
          ))
        ) : (
          <p>Your cart is empty.</p>
        )}
        <h3>
          Total: ₹{cart.reduce((total, item) => total + Number(item.price), 0)}
        </h3>
      </div>
    </section>
  );
}

export default StylistList;
