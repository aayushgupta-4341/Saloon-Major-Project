import { useState, useEffect } from "react";

function StylistList({ category, salonId, cart, setCart }) {
  const [search, setSearch] = useState("");
  const [selectedExperience, setSelectedExperience] = useState("All");
  const [sortBy, setSortBy] = useState("rating");
  const [stylists, setStylists] = useState([]);
  const [selectedStylist, setSelectedStylist] = useState(null);

  // Services state
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(false);

  useEffect(() => {
    let url = "http://localhost:5000/api/stylists";

    if (salonId) {
      url += `?salonId=${salonId}`;
    }

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch stylists");
        return res.json();
      })
      .then((data) => {
        setStylists(data.data || []);
      })
      .catch((error) => {
        console.error("Error fetching stylists:", error);
      });
  }, [salonId]);

  // Fetch services whenever selected stylist changes
  useEffect(() => {
    if (!selectedStylist?._id) {
      setServices([]);
      return;
    }

    setServicesLoading(true);

    fetch(`http://localhost:5000/api/services?stylistId=${selectedStylist._id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch services");
        return res.json();
      })
      .then((data) => {
        setServices(data.data || []);
      })
      .catch((error) => {
        console.error("Error fetching services:", error);
        setServices([]);
      })
      .finally(() => {
        setServicesLoading(false);
      });
  }, [selectedStylist]);

  const filteredStylists = stylists.filter((stylist) => {
    const matchesCategory =
      !category ||
      category === "All" ||
      stylist.categories?.some(
        (item) => item.name?.toLowerCase() === category.toLowerCase(),
      );

    const stylistName = String(stylist.user?.name || "");
    const specialization = String(stylist.specialization || "");

    const matchesSearch =
      stylistName.toLowerCase().includes(search.toLowerCase()) ||
      specialization.toLowerCase().includes(search.toLowerCase());

    const experienceYears = Number(stylist.experience) || 0;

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
      return (b.ratingAverage || 0) - (a.ratingAverage || 0);
    }

    if (sortBy === "experience") {
      return (b.experience || 0) - (a.experience || 0);
    }

    return 0;
  });

  // Add service to cart
  const addToCart = (service) => {
    const alreadyAdded = cart.some((item) => item.serviceId === service._id);

    if (alreadyAdded) {
      alert("This service is already in your cart!");
      return;
    }

    const cartItem = {
      serviceId: service._id,
      name: service.name,
      price: service.price,
      duration: service.duration,
      stylistName: selectedStylist.user?.name || "Stylist",
    };

    setCart((prevCart) => [...prevCart, cartItem]);

    alert(`${service.name} added to cart!`);
  };

  return (
    <section className="stylist-section" id="stylists">
      <p className="section-label">OUR PROFESSIONALS</p>
      <h2>
        {!category || category === "All" ? "Available" : category} Stylists
      </h2>
      <p>Choose from our experienced beauty professionals.</p>

      <div className="search-box">
        <input
          type="text"
          placeholder="Search stylist or specialization..."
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
              <h3>{stylist.user?.name || "Stylist"}</h3>

              <p>{stylist.categories?.map((item) => item.name).join(", ")}</p>

              <p>Experience: {stylist.experience} Years</p>

              <p>
                ⭐ {stylist.ratingAverage || 0} ({stylist.ratingCount || 0}{" "}
                reviews)
              </p>

              <p>Specialization: {stylist.specialization}</p>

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
          <h2>{selectedStylist.user?.name || "Stylist"}</h2>

          <p>{selectedStylist.user?.role}</p>
          <p>Experience: {selectedStylist.experience} Years</p>

          <p>
            Categories:{" "}
            {selectedStylist.categories?.map((item) => item.name).join(", ")}
          </p>

          <p>Specialization: {selectedStylist.specialization}</p>
          <p>Rating: ⭐ {selectedStylist.ratingAverage}</p>
          <p>Reviews: {selectedStylist.ratingCount}</p>
          <p>Languages: {selectedStylist.languages?.join(", ")}</p>
          <p>Country: {selectedStylist.country}</p>

          <h3>Professional Gallery</h3>

          <div className="professional-gallery">
            {selectedStylist.gallery?.length > 0 ? (
              selectedStylist.gallery.map((photo) => (
                <div key={photo._id}>
                  <img
                    src={photo.image}
                    alt={photo.title || "Stylist work"}
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                    loading="lazy"
                  />
                  <p>{photo.title}</p>
                </div>
              ))
            ) : (
              <p>No gallery photos available yet.</p>
            )}
          </div>

          <h3>Certifications</h3>

          {selectedStylist.certifications?.length > 0 ? (
            selectedStylist.certifications.map((item, index) => (
              <p key={index}>{item}</p>
            ))
          ) : (
            <p>No certifications available.</p>
          )}

          <h3>Services</h3>

          {servicesLoading ? (
            <p>Loading services...</p>
          ) : services.length > 0 ? (
            <div className="stylist-services">
              {services.map((service) => (
                <div className="service-card" key={service._id}>
                  <h4>{service.name}</h4>
                  <p>Price: ₹{service.price}</p>
                  <p>Duration: {service.duration} minutes</p>

                  <button onClick={() => addToCart(service)}>
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p>No services available for this stylist.</p>
          )}

          <button onClick={() => setSelectedStylist(null)}>
            Close Profile
          </button>
        </div>
      )}

      <div className="cart-section" id="cart">
        <h2>My Cart</h2>

        {cart.length > 0 ? (
          cart.map((item, index) => (
            <div className="cart-item" key={item.serviceId || index}>
              <p>
                {item.name} - ₹{item.price}
              </p>

              {item.stylistName && <p>Stylist: {item.stylistName}</p>}

              {item.duration && <p>Duration: {item.duration} minutes</p>}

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
