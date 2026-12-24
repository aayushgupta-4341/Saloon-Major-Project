import ChatBox from "./ChatBox.jsx";
import { useState } from "react";
import Categories from "./categories.jsx";
import StylistList from "./StylistList.jsx";
import Subcategories from "./Subcategories.jsx";
import Cart from "./Cart.jsx";
import Booking from "./Booking.jsx";

function Home() {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [cartItems, setCartItems] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [showBooking, setShowBooking] = useState(false);

  const addToCart = (item) => {
    setCartItems((prevItems) => [...prevItems, item]);
    alert("Service added to cart!");
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setSelectedSubcategory("");
    setShowCart(false);
    setShowBooking(false);
  };

  const handleSubcategorySelect = (subcategory) => {
    setSelectedSubcategory(subcategory);
  };

  const handleShowStylists = () => {
    setSelectedCategory("All");
    setSelectedSubcategory("All");
    setShowCart(false);
    setShowBooking(false);
  };

  return (
    <div className="home-page">
      <nav className="navbar">
        <h2 className="logo">Rent a Chair</h2>

        <div className="nav-links">
          <a
            href="#home"
            onClick={() => {
              setShowCart(false);
              setShowBooking(false);
              setSelectedCategory("");
              setSelectedSubcategory("");
            }}
          >
            Home
          </a>

          <a
            href="#categories"
            onClick={() => {
              setShowCart(false);
              setShowBooking(false);
              setSelectedCategory("");
              setSelectedSubcategory("");
            }}
          >
            Categories
          </a>

          <a href="#stylists" onClick={handleShowStylists}>
            Stylists
          </a>

          <button
            onClick={() => {
              setShowCart(true);
              setShowBooking(false);
            }}
          >
            Cart ({cartItems.length})
          </button>
        </div>

        <button className="cart-nav-btn" onClick={() => setShowCart(true)}>
          🛒 Cart ({cart.length})
        </button>

        <button className="login-btn">Login</button>
      </nav>

      {showCart ? (
        <section>
          {showBooking ? (
            <Booking
              cartItems={cartItems}
              onBack={() => setShowBooking(false)}
              onBookingSuccess={() => setCartItems([])}
            />
          ) : (
            <>
              <button onClick={() => setShowCart(false)}>
                ← Continue Shopping
              </button>

              <Cart
                cartItems={cartItems}
                setCartItems={setCartItems}
                onProceedBooking={() => setShowBooking(true)}
              />
            </>
          )}
        </section>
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
              onSelectSubcategory={handleSubcategorySelect}
            />
          )}

          {selectedCategory && selectedSubcategory && (
            <div id="stylists">
              <StylistList
                category={selectedCategory}
                onAddToCart={addToCart}
              />
              <ChatBox />
            </div>
          )}
        </>
      )}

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
