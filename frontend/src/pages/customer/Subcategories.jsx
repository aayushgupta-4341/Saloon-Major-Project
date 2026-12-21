import { useEffect, useState } from "react";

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
    fetch("http://localhost:5000/api/categories")
      .then((response) => response.json())
      .then((result) => {
        if (result.success) {
          const selectedCategory = result.data.find(
            (item) => item.name === category
          );

          if (selectedCategory) {
            setSubcategories(selectedCategory.subcategories);
          }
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
            <div className="category-card" key={item}>
              <div className="category-icon">
                {subcategoryDetails[item]?.icon}
              </div>

              <h3>{item}</h3>

              <p>{subcategoryDetails[item]?.description}</p>

              <button onClick={() => onSelectSubcategory(item)}>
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