
import { useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL;

function StylistList({
  category,
  subcategory,
  salonId,
  cart = [],
  setCart,
}) {
  const [search, setSearch] = useState("");
  const [selectedExperience, setSelectedExperience] = useState("All");
  const [sortBy, setSortBy] = useState("rating");
  const [stylists, setStylists] = useState([]);
  const [selectedStylist, setSelectedStylist] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch stylists
  useEffect(() => {
    const fetchStylists = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();

        if (category && category !== "All") {
          params.append("category", category);
        }

        if (subcategory && subcategory !== "All") {
          params.append("subcategory", subcategory);
        }

        if (salonId) {
          params.append("salonId", salonId);
        }

        const response = await fetch(
          `${API_URL}/api/stylists?${params.toString()}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch stylists");
        }

        const result = await response.json();

        if (result.success) {
          setStylists(result.data || []);
        } else {
          setError("Unable to fetch stylists.");
        }
      } catch (error) {
        console.error("Error fetching stylists:", error);
        setError("Unable to connect to server.");
      } finally {
        setLoading(false);
      }
    };

    fetchStylists();
  }, [category, subcategory, salonId]);

  // Fetch services when stylist is selected
  useEffect(() => {
    if (!selectedStylist?._id) {
      setServices([]);
      return;
    }

    const fetchServices = async () => {
      try {
        setServicesLoading(true);

        const response = await fetch(
          `${API_URL}/api/services?stylistId=${selectedStylist._id}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch services");
        }

        const result = await response.json();
        setServices(result.data || []);
      } catch (error) {
        console.error("Error fetching services:", error);
        setServices([]);
      } finally {
        setServicesLoading(false);
      }
    };

    fetchServices();
  }, [selectedStylist]);

  // Search and filters
  const filteredStylists = stylists.filter((stylist) => {
    const stylistName = String(
      stylist.name || stylist.user?.name || ""
    );

    const specialization = Array.isArray(stylist.specialization)
      ? stylist.specialization.join(" ")
      : String(stylist.specialization || "");

    const serviceNames = (stylist.services || [])
      .map((service) => service.name || "")
      .join(" ");

    const searchText = search.toLowerCase();

    const matchesSearch =
      stylistName.toLowerCase().includes(searchText) ||
      specialization.toLowerCase().includes(searchText) ||
      serviceNames.toLowerCase().includes(searchText);

    const matchesCategory =
      !category ||
      category === "All" ||
      stylist.category === category ||
      stylist.categories?.some(
        (item) => item.name?.toLowerCase() === category.toLowerCase()
      );

    const matchesSubcategory =
      !subcategory ||
      subcategory === "All" ||
      stylist.subcategory === subcategory;

    const experienceYears = Number(stylist.experience) || 0;

    const matchesExperience =
      selectedExperience === "All" ||
      (selectedExperience === "0-3" && experienceYears <= 3) ||
      (selectedExperience === "3-5" &&
        experienceYears > 3 &&
        experienceYears <= 5) ||
      (selectedExperience === "5+" && experienceYears > 5);

    return (
      matchesCategory &&
      matchesSubcategory &&
      matchesSearch &&
      matchesExperience
    );
  });

  // Sorting
  const sortedStylists = [...filteredStylists].sort((a, b) => {
    if (sortBy === "rating") {
      const ratingA = Number(a.rating ?? a.ratingAverage) || 0;
      const ratingB = Number(b.rating ?? b.ratingAverage) || 0;

      return ratingB - ratingA;
    }

    if (sortBy === "experience") {
      return (
        (Number(b.experience) || 0) -
        (Number(a.experience) || 0)
      );
    }

    return 0;
  });

  // Add service to cart
  const addToCart = (service) => {
    if (!setCart) return;

    const alreadyAdded = cart.some(
      (item) => item.serviceId === service._id
    );

    if (alreadyAdded) {
      alert("This service is already in your cart!");
      return;
    }

    const cartItem = {
      serviceId: service._id,
      name: service.name,
      price: service.price,
      duration: service.duration,
      stylistName:
        selectedStylist.name || selectedStylist.user?.name || "Stylist",
    };

    setCart((prevCart) => [...prevCart, cartItem]);

    alert(`${service.name} added to cart!`);
  };

  return (
    <section className="stylist-section" id="stylists">
      <p className="section-label">OUR PROFESSIONALS</p>

      <h2>
        {category && category !== "All" ? category : "Available"}{" "}
        {subcategory && subcategory !== "All"
          ? subcategory
          : ""}{" "}
        Stylists
      </h2>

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
        {loading ? (
          <p>Loading stylists...</p>
        ) : error ? (
          <p>{error}</p>
        ) : sortedStylists.length > 0 ? (
          sortedStylists.map((stylist) => {
            const name = stylist.name || stylist.user?.name || "Stylist";

            const categories = stylist.categories?.length
              ? stylist.categories.map((item) => item.name).join(", ")
              : stylist.category || "";

            const specialization = Array.isArray(stylist.specialization)
              ? stylist.specialization.join(", ")
              : stylist.specialization || "";

            const rating = stylist.rating ?? stylist.ratingAverage ?? 0;
            const reviews = stylist.reviews ?? stylist.ratingCount ?? 0;

            return (
              <div className="stylist-card" key={stylist._id}>
                <h3>{name}</h3>

                <p>{stylist.role || stylist.user?.role}</p>

                <p>{categories}</p>

                {stylist.subcategory && (
                  <p>{stylist.subcategory}</p>
                )}

                <p>Specialization: {specialization}</p>

                <p>Experience: {stylist.experience} Years</p>

                <p>
                  ⭐ {rating} ({reviews} reviews)
                </p>

                <button onClick={() => setSelectedStylist(stylist)}>
                  View Profile
                </button>
              </div>
            );
          })
        ) : (
          <p>No stylists found for this filter.</p>
        )}
      </div>

      {/* Stylist Profile */}
      {selectedStylist && (
        <div className="stylist-profile">
          <h2>
            {selectedStylist.name ||
              selectedStylist.user?.name ||
              "Stylist"}
          </h2>

          <p>{selectedStylist.role || selectedStylist.user?.role}</p>

          <p>Experience: {selectedStylist.experience} Years</p>

          <p>
            Categories:{" "}
            {selectedStylist.categories
              ?.map((item) => item.name)
              .join(", ") || selectedStylist.category}
          </p>

          <p>
            Specialization:{" "}
            {Array.isArray(selectedStylist.specialization)
              ? selectedStylist.specialization.join(", ")
              : selectedStylist.specialization}
          </p>

          <p>
            Rating: ⭐{" "}
            {selectedStylist.rating ??
              selectedStylist.ratingAverage ??
              0}
          </p>

          <p>
            Reviews:{" "}
            {selectedStylist.reviews ??
              selectedStylist.ratingCount ??
              0}
          </p>

          <p>
            Languages: {selectedStylist.languages?.join(", ")}
          </p>

          <p>Country: {selectedStylist.country}</p>

          <h3>Professional Gallery</h3>

          <div className="professional-gallery">
            {selectedStylist.gallery?.length > 0 ? (
              selectedStylist.gallery.map((photo, index) => (
                <div key={photo._id || index}>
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
            ) : selectedStylist.professionalGallery?.length > 0 ? (
              selectedStylist.professionalGallery.map((photo, index) => (
                <div key={index}>
                  <img
                    src={photo}
                    alt="Stylist work"
                    loading="lazy"
                  />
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

      {/* Cart */}
      <div className="cart-section" id="cart">
        <h2>My Cart</h2>

        {cart.length > 0 ? (
          cart.map((item, index) => (
            <div className="cart-item" key={item.serviceId || index}>
              <p>
                {item.name} - ₹{item.price}
              </p>

              {item.stylistName && (
                <p>Stylist: {item.stylistName}</p>
              )}

              {item.duration && (
                <p>Duration: {item.duration} minutes</p>
              )}

              <button
                onClick={() =>
                  setCart((prevCart) =>
                    prevCart.filter((_, i) => i !== index)
                  )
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
          Total: ₹
          {cart.reduce(
            (total, item) => total + Number(item.price),
            0
          )}
        </h3>
      </div>
    </section>
  );
}

export default StylistList;
