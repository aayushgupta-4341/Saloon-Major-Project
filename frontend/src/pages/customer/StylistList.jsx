import { useState } from "react";

function StylistList({ category }) {
  const [search, setSearch] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [selectedExperience, setSelectedExperience] = useState("All");
  const [sortBy, setSortBy] = useState("rating");

  const stylists = [
    {
      id: 1,
      name: "Rahul Sharma",
      category: "Men",
      specialty: "Haircut & Beard Styling",
      experience: "5 Years",
      rating: "4.8",
      location: "Nashik",
    },
    {
      id: 2,
      name: "Priya Patil",
      category: "Women",
      specialty: "Hair & Beauty Expert",
      experience: "6 Years",
      rating: "4.9",
      location: "Nashik",
    },
    {
      id: 3,
      name: "Amit Deshmukh",
      category: "Men",
      specialty: "Hair Styling",
      experience: "4 Years",
      rating: "4.7",
      location: "Pune",
    },
  ];

  const filteredStylists = stylists.filter((stylist) => {
  const matchesCategory = category === "All" || stylist.category === category;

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
    (selectedExperience === "3-5" && experienceYears > 3 && experienceYears <= 5) ||
    (selectedExperience === "5+" && experienceYears > 5);

  return matchesCategory && matchesSearch && matchesLocation && matchesExperience;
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
      <h2>{category} Stylists</h2>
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
        <label htmlFor="location">Filter by Location: </label>

        <select
          id="location"
          value={selectedLocation}
          onChange={(e) => setSelectedLocation(e.target.value)}
        >
          <option value="All">All Locations</option>
          <option value="Nashik">Nashik</option>
          <option value="Pune">Pune</option>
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