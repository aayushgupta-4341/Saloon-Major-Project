
function StylistList({ category, onAddToCart }) {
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
          `http://localhost:5000/api/stylists?${params.toString()}`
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

  const stylists = [
    {
      id: 1,
      name: "Rahul Sharma",
      category: "Men",
      specialty: "Haircut & Beard Styling",
      experience: "5 Years",
      rating: "4.8",
      phone: "9876543210",
      location: "Nashik",
      price: 300,
      duration: 45,
    },
    {
      id: 2,
      name: "Priya Patil",
      category: "Women",
      specialty: "Hair & Beauty Expert",
      experience: "6 Years",
      rating: "4.9",
      phone: "9876543211",
      location: "Nashik",
      price: 600,
      duration: 60,
    },
    {
      id: 3,
      name: "Amit Deshmukh",
      category: "Men",
      specialty: "Hair Styling",
      experience: "4 Years",
      rating: "4.7",
      phone: "9876543212",
      location: "Pune",
      price: 400,
      duration: 40,
    },
  ];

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
          `http://localhost:5000/api/services?stylistId=${selectedStylist._id}`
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
    const matchesCategory =
      category === "All" || stylist.category === category;

    const matchesSearch =
      stylist.name.toLowerCase().includes(search.toLowerCase()) ||
      stylist.specialty.toLowerCase().includes(search.toLowerCase());

    const matchesLocation =
      selectedLocation === "All" ||
      stylist.location === selectedLocation;

    const experienceYears = parseInt(stylist.experience);

    const matchesExperience =
      selectedExperience === "All" ||
      (selectedExperience === "0-3" && experienceYears <= 3) ||
      (selectedExperience === "3-5" &&
        experienceYears > 3 &&
        experienceYears <= 5) ||
      (selectedExperience === "5+" && experienceYears > 5);

    return (
      matchesCategory &&
      matchesSearch &&
      matchesLocation &&
      matchesExperience
    );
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
            <div className="stylist-card" key={stylist.id}>
              <h3>{stylist.name}</h3>
              <p>{stylist.category}</p>
              <p>{stylist.specialty}</p>
              <p>Experience: {stylist.experience}</p>
              <p>⭐ {stylist.rating}</p>
              <p>📍 {stylist.location}</p>
              <p>Price: ₹{stylist.price}</p>
              <p>Duration: {stylist.duration} minutes</p>
              <a href={`tel:${stylist.phone}`} className="call-button">
  Call Stylist
</a>

              <button
                onClick={() =>
                  onAddToCart({
                    id: stylist.id,
                    name: stylist.specialty,
                    stylistName: stylist.name,
                    price: stylist.price,
                    duration: stylist.duration,
                  })
                }
              >
                Add to Cart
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
