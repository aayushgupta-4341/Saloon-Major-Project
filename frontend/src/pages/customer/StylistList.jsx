import { useEffect, useState } from "react";

function StylistList({ category, subcategory }) {
  const [stylists, setStylists] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedExperience, setSelectedExperience] = useState("All");
  const [sortBy, setSortBy] = useState("rating");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

        const response = await fetch(
          `http://localhost:5000/api/stylists?${params.toString()}`
        );

        const result = await response.json();

        if (result.success) {
          setStylists(result.data);
        } else {
          setError("Unable to fetch stylists.");
        }
      } catch (error) {
        console.log("Error fetching stylists:", error);
        setError("Unable to connect to server.");
      } finally {
        setLoading(false);
      }
    };

    fetchStylists();
  }, [category, subcategory]);

  const filteredStylists = stylists.filter((stylist) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      stylist.name.toLowerCase().includes(searchText) ||
      stylist.specialization?.some((item) =>
        item.toLowerCase().includes(searchText)
      ) ||
      stylist.services?.some((service) =>
        service.name.toLowerCase().includes(searchText)
      );

    const experienceYears = parseInt(stylist.experience) || 0;

    const matchesExperience =
      selectedExperience === "All" ||
      (selectedExperience === "0-3" && experienceYears <= 3) ||
      (selectedExperience === "3-5" &&
        experienceYears > 3 &&
        experienceYears <= 5) ||
      (selectedExperience === "5+" && experienceYears > 5);

    return matchesSearch && matchesExperience;
  });

  const sortedStylists = [...filteredStylists].sort((a, b) => {
    if (sortBy === "rating") {
      return b.rating - a.rating;
    }

    if (sortBy === "experience") {
      return parseInt(b.experience) - parseInt(a.experience);
    }

    return 0;
  });

  return (
    <section className="stylist-section" id="stylists">
      <p className="section-label">OUR PROFESSIONALS</p>

      <h2>{category} {subcategory} Stylists</h2>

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
          sortedStylists.map((stylist) => (
            <div className="stylist-card" key={stylist._id}>
              <h3>{stylist.name}</h3>

              <p>{stylist.role}</p>

              <p>
                {stylist.category} - {stylist.subcategory}
              </p>

              <p>
                Specialization: {stylist.specialization?.join(", ")}
              </p>

              <p>Experience: {stylist.experience}</p>

              <p>⭐ {stylist.rating} ({stylist.reviews} reviews)</p>

              <div>
                <strong>Services:</strong>

                {stylist.services?.map((service) => (
                  <p key={service._id}>
                    {service.name} - ₹{service.price} ({service.duration})
                  </p>
                ))}
              </div>

              <button>View Profile</button>
            </div>
          ))
        ) : (
          <p>No stylists found for this filter.</p>
        )}
      </div>
    </section>
  );
}

export default StylistList;