import { useState } from "react";
import Categories from "./categories.jsx";
import StylistList from "./StylistList.jsx";
import Subcategories from "./Subcategories.jsx";

function Home() {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setSelectedSubcategory("");
  };

  return (
    <div className="home-page">
      <nav className="navbar">
        <h2 className="logo">Rent a Chair</h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#categories">Categories</a>
          <a
            href="#stylists"
            onClick={() => {
              setSelectedCategory("All");
              setSelectedSubcategory("All");
            }}
          >
            Stylists
          </a>
        </div>

        <button className="login-btn">Login</button>
      </nav>

      <section className="hero-section" id="home">
        <div className="hero-content">
          <p className="tagline">YOUR STYLE, YOUR CHOICE</p>
          <h1>
            Look Good.
            <br />
            Feel Great.
          </h1>
          <p>
            Discover professional stylists and book your
            favourite salon services easily.
          </p>
          <a href="#categories" className="explore-btn">
            Explore Services
          </a>
        </div>

        <div className="hero-image">
          <div className="hero-placeholder">✂️</div>
        </div>
      </section>

      <div id="categories">
        <Categories onSelectCategory={handleCategorySelect} />
      </div>

      {selectedCategory && !selectedSubcategory && (
        <Subcategories
          category={selectedCategory}
          onSelectSubcategory={setSelectedSubcategory}
        />
      )}

      {selectedCategory && selectedSubcategory && (
        <StylistList
          category={selectedCategory}
          subcategory={selectedSubcategory}
        />
      )}

      <footer className="footer">
        <h2>Rent a Chair</h2>
        <p>Your style, your choice.</p>
        <p>© 2026 Rent a Chair</p>
      </footer>
    </div>
  );
}

export default Home;