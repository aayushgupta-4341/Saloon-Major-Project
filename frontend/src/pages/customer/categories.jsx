import { useState } from "react";

function Categories({ onSelectCategory }) {
  const [selectedCategory, setSelectedCategory] = useState("");

  const categories = [
    {
      name: "Men",
      icon: "👨",
      description: "Haircuts, Beard & Grooming",
    },
    {
      name: "Women",
      icon: "👩",
      description: "Hair, Skin & Beauty",
    },
    {
      name: "Children",
      icon: "🧒",
      description: "Kids Haircuts & Styling",
    },
  ];

  return (
    <div className="categories-section">
      <p className="section-label">EXPLORE SERVICES</p>
      <h2>Choose Your Category</h2>
      <p className="section-description">
        Find the right grooming and beauty services for you.
      </p>

      <div className="category-list">
        {categories.map((category) => (
          <div className="category-card" key={category.name}>
            <div className="category-icon">{category.icon}</div>
            <h3>{category.name}</h3>
            <p>{category.description}</p>

            <button onClick={() => onSelectCategory(category.name)}>
              Explore →
            </button>
          </div>
        ))}
      </div>


      
    </div>
  );
}

export default Categories;