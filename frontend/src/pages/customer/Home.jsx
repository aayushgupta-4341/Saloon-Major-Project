import { useState, useEffect, useRef } from "react";
import Categories from "./categories.jsx";
import StylistList from "./StylistList.jsx";
import Subcategories from "./Subcategories.jsx";
import SalonList from "./SalonList.jsx";
import Cart from "./Cart.jsx";

function Home({
  isAuthenticated,
  customer,
  onAccountClick,
  onEditProfile,
  onLogout,
  isVisible,
}) {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const dropdownRef = useRef(null);

  // Get the customer's first name
  const firstName = customer?.name?.trim().split(/\s+/)[0];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Close dropdown when navigating or logging out
  useEffect(() => {
    if (!isVisible || !isAuthenticated) {
      setShowDropdown(false);
    }
  }, [isVisible, isAuthenticated]);

  // Category select hone ke baad Subcategories par scroll
  useEffect(() => {
    if (selectedCategory && !showCart) {
      document.getElementById("subcategories")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [selectedCategory, showCart]);

  // Subcategory select hone ke baad Stylist Listing par scroll
  useEffect(() => {
    if (selectedSubcategory && !showCart) {
      document.getElementById("stylists")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [selectedSubcategory, showCart]);

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setSelectedSubcategory("");
    setShowCart(false);
  };

  const handleProfileClick = () => {
    setShowDropdown(false);
    onAccountClick();
  };

  const handleEditClick = () => {
    setShowDropdown(false);
    onEditProfile();
  };

  const handleLogoutClick = () => {
    setShowDropdown(false);
    setCart([]);
    setShowCart(false);
    onLogout();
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

        {/* Customer account */}
        {!isAuthenticated ? (
          <button
            type="button"
            className="login-btn"
            onClick={onAccountClick}
          >
            Login
          </button>
        ) : (
          <div
            className="customer-account"
            ref={dropdownRef}
          >
            <button
              type="button"
              className="customer-account-btn"
              onClick={() =>
                setShowDropdown((previous) => !previous)
              }
              aria-expanded={showDropdown}
              aria-controls="customer-account-dropdown"
            >
              <span className="customer-nav-avatar">
                {firstName
                  ? firstName.charAt(0).toUpperCase()
                  : "C"}
              </span>

              <span className="customer-nav-name">
                {firstName ? `Hi, ${firstName}` : "My Account"}
              </span>

              <span
                className={`customer-dropdown-arrow ${
                  showDropdown ? "open" : ""
                }`}
                aria-hidden="true"
              >
                ▾
              </span>
            </button>

            {showDropdown && (
              <div
                className="customer-account-dropdown"
                id="customer-account-dropdown"
              >
                <div className="customer-dropdown-header">
                  <strong>
                    {customer?.name || "Customer"}
                  </strong>

                  <span>Customer Account</span>
                </div>

                <button
                  type="button"
                  className="customer-dropdown-item"
                  onClick={handleProfileClick}
                >
                  <span aria-hidden="true">👤</span>
                  My Profile
                </button>

                <button
                  type="button"
                  className="customer-dropdown-item"
                  onClick={handleEditClick}
                >
                  <span aria-hidden="true">✎</span>
                  Edit Profile
                </button>

                <div className="customer-dropdown-divider" />

                <button
                  type="button"
                  className="customer-dropdown-item customer-dropdown-logout"
                  onClick={handleLogoutClick}
                >
                  <span aria-hidden="true">↪</span>
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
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
              <p className="tagline">
                YOUR STYLE, YOUR CHOICE
              </p>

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
            <div id="subcategories">
              <Subcategories
                category={selectedCategory}
                onSelectSubcategory={setSelectedSubcategory}
              />
            </div>
          )}

          {selectedCategory && selectedSubcategory && (
            <div id="stylists">
              <StylistList
                category={selectedCategory}
                subcategory={selectedSubcategory}
                cart={cart}
                setCart={setCart}
              />
            </div>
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