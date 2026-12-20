function Subcategories({ category, onSelectSubcategory }) {
  const subcategories = [
    {
      name: "Hair Care",
      icon: "✂️",
      description: "Haircut, Hair Styling & Hair Treatment",
    },
    {
      name: "Body Care",
      icon: "🧖",
      description: "Body Grooming, Skin Care & Beauty",
    },
  ];

  return (
    <section className="categories-section subcategories-section">
      <p className="section-label">EXPLORE SERVICES</p>

      <h2>{category} Services</h2>

      <p className="section-description">
        Choose the service category you are looking for.
      </p>

      <div className="category-list">
        {subcategories.map((item) => (
          <div className="category-card" key={item.name}>
            <div className="category-icon">{item.icon}</div>

            <h3>{item.name}</h3>

            <p>{item.description}</p>

            <button onClick={() => onSelectSubcategory(item.name)}>
              Explore →
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Subcategories;