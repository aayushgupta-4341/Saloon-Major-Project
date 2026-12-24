import { useEffect, useState } from "react";

function Subcategories({ category, onSelectSubcategory }) {
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const subcategoryDetails = {
    "Hair care": {
      icon: "✂️",
      description: "Haircut, Hair Styling & Hair Treatment",
    },
    "Body care": {
      icon: "🧖",
      description: "Body Grooming, Skin Care & Beauty",
    },
    "Beard care": {
      icon: "🧔",
      description: "Beard Styling & Grooming",
    },
    Makeup: {
      icon: "💄",
      description: "Makeup & Beauty Services",
    },
  };

  useEffect(() => {
    setLoading(true);

    fetch("http://localhost:5000/api/categories")
      .then((response) => response.json())
      .then((result) => {
        if (result.success) {
          const selectedCategory = result.data.find(
            (item) =>
              item.name.toLowerCase() === category.toLowerCase() &&
              item.parent === null,
          );

          const filtered = result.data.filter(
            (item) => item.parent === selectedCategory?._id,
          );

          setSubcategories(filtered);
        }
      })
      .catch((error) => {
        console.log("Error fetching subcategories:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [category]);

  return (
    <section className="categories-section subcategories-section">
      <p className="section-label">EXPLORE SERVICES</p>
      <h2>{category} Services</h2>
      <p className="section-description">
        Choose the service category you are looking for.
      </p>

      {loading ? (
        <p>Loading subcategories...</p>
      ) : (
        <div className="category-list">
          {subcategories.map((item) => (
            <div className="category-card" key={item._id}>
              <div className="category-icon">
                {subcategoryDetails[item.name]?.icon || "✨"}
              </div>

              <h3>{item.name}</h3>

              <p>
                {subcategoryDetails[item.name]?.description ||
                  "Explore our professional services."}
              </p>

              <button onClick={() => onSelectSubcategory(item.name)}>
                Explore →
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Subcategories;
