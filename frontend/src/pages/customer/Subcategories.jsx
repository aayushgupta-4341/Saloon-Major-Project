import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

function Subcategories({ category, onSelectSubcategory }) {
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const subcategoryDetails = {
    "Hair Care": {
      icon: "✂️",
      description: "Haircut, Hair Styling & Hair Treatment",
    },
    "Body Care": {
      icon: "🧖",
      description: "Body Grooming, Skin Care & Beauty",
    },
  };

  useEffect(() => {
    setLoading(true);

    fetch(`${API_URL}/api/categories`)
      .then((response) => response.json())
      .then((result) => {
        if (result.success) {
          const selectedCategory = result.data.find(
            (item) =>
              item.name.toLowerCase() === category.toLowerCase()
          );

          setSubcategories(selectedCategory?.subcategories || []);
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
      ) : subcategories.length > 0 ? (
        <div className="category-list">
          {subcategories.map((item) => (
            <div className="category-card" key={item}>
              <div className="category-icon">
                {subcategoryDetails[item]?.icon || "✨"}
              </div>

              <h3>{item}</h3>

              <p>
                {subcategoryDetails[item]?.description ||
                  "Explore our professional services."}
              </p>

              <button onClick={() => onSelectSubcategory(item)}>
                Explore →
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p>No subcategories available.</p>
      )}
    </section>
  );
}

export default Subcategories;