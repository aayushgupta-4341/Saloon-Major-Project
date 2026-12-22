
import { useState } from "react";

function Cart() {
  const [cartItems, setCartItems] = useState([]);

  const removeItem = (id) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item.id !== id)
    );
  };

  const totalAmount = cartItems.reduce(
    (total, item) => total + Number(item.price || 0),
    0
  );

  const handleBooking = () => {
    alert("Please connect your booking details to continue.");
  };

  return (
    <div className="cart-container">
      <h1>My Cart</h1>
      <p>Review your selected salon services.</p>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <h3>Your Cart is Empty</h3>
          <p>Please select some services to continue.</p>
        </div>
      ) : (
        <>
          {cartItems.map((item) => (
            <div key={item.id} className="cart-item">
              <h3>{item.name}</h3>
              <p>Price: ₹{item.price}</p>

              <button onClick={() => removeItem(item.id)}>
                Remove
              </button>
            </div>
          ))}

          <div className="cart-total">
            <h2>Total: ₹{totalAmount}</h2>

            <button onClick={handleBooking}>
              Proceed to Booking
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Cart;
