import { useEffect, useState } from "react";

function Categories({ onSelectCategory }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const categoryDetails = {
    Men: {
      icon: "👨",
      description: "Haircuts, Beard & Grooming",
    },
    Women: {
      icon: "👩",
      description: "Hair, Skin & Beauty",
    },
    Children: {
      icon: "🧒",
      description: "Kids Haircuts & Styling",
    },
  };

  useEffect(() => {
    fetch("http://localhost:5000/api/categories")
      .then((response) => response.json())
      .then((result) => {
        if (result.success) {
          setCategories(result.data);
        }
      })
      .catch((error) => {
        console.log("Error fetching categories:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="categories-section">
      <p className="section-label">EXPLORE SERVICES</p>
      <h2>Choose Your Category</h2>
      <p className="section-description">
        Find the right grooming and beauty services for you.
      </p>

      {loading ? (
        <p>Loading categories...</p>
      ) : (
        <div className="category-list">
          {categories.map((category) => (
            <div className="category-card" key={category._id}>
              <div className="category-icon">
                {categoryDetails[category.name]?.icon}
              </div>

              <h3>{category.name}</h3>

              <p>
                {categoryDetails[category.name]?.description}
              </p>

              <button onClick={() => onSelectCategory(category.name)}>
                Explore →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Categories;