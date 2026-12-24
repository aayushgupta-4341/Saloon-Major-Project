import { useState } from "react";
import Categories from "./categories.jsx";
import StylistList from "./StylistList.jsx";
import Subcategories from "./Subcategories.jsx";
import SalonList from "./SalonList.jsx";
import Cart from "./Cart.jsx";

function Home({ isAuthenticated, onAccountClick }) {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setSelectedSubcategory("");
    setShowCart(false);
  };

  return (
    <div className="home-page">
      <nav className="navbar">
        <h2 className="logo">Rent a Chair</h2>

        <div className="nav-links">
          <a href="#home" onClick={() => setShowCart(false)}>
            Home
          </a>

          <a href="#categories" onClick={() => setShowCart(false)}>
            Categories
          </a>

          <a
            href="#stylists"
            onClick={() => {
              setShowCart(false);
              setSelectedCategory("All");
              setSelectedSubcategory("All");
            }}
          >
            Stylists
          </a>
        </div>

        <button
          className="cart-nav-btn"
          onClick={() => setShowCart(true)}
        >
          🛒 Cart ({cart.length})
        </button>

        <button
          className="login-btn"
          onClick={onAccountClick}
        >
          {isAuthenticated ? "Profile" : "Login"}
        </button>
      </nav>

      {showCart ? (
        <Cart
          cart={cart}
          setCart={setCart}
          onBack={() => setShowCart(false)}
        />
      ) : (
        <>
          <section className="hero-section" id="home">
            <div className="hero-content">
              <p className="tagline">YOUR STYLE, YOUR CHOICE</p>

              <h1>
                Look Good.
                <br />
                Feel Great.
              </h1>

              <p>
                Discover professional stylists and book your favourite salon
                services easily.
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

          {selectedCategory && (
            <Subcategories
              category={selectedCategory}
              onSelectSubcategory={setSelectedSubcategory}
            />
          )}

          {selectedCategory && selectedSubcategory && (
            <StylistList
              category={selectedCategory}
              subcategory={selectedSubcategory}
              cart={cart}
              setCart={setCart}
            />
          )}

          <SalonList cart={cart} setCart={setCart} />

          <footer className="footer">
            <h2>Rent a Chair</h2>
            <p>Your style, your choice.</p>
            <p>© 2026 Rent a Chair</p>
          </footer>
        </>
      )}
    </div>
  );
}

export default Home;