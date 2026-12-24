
function Cart({ cartItems, setCartItems, onProceedBooking }) {
  const removeItem = (id) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item.id !== id)
    );
  };

  const totalAmount = cartItems.reduce(
    (total, item) => total + Number(item.price || 0),
    0
  );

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
          {cartItems.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              className="cart-item"
            >
              <h3>{item.name}</h3>
              <p>Stylist: {item.stylistName}</p>
              <p>Price: ₹{item.price}</p>
              <p>Duration: {item.duration} minutes</p>

              <button onClick={() => removeItem(item.id)}>
                Remove
              </button>
            </div>
          ))}

          <div className="cart-total">
            <h2>Total: ₹{totalAmount}</h2>

            <button onClick={onProceedBooking}>
              Proceed to Booking
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Cart;
