function Cart({ cart, setCart, onBack }) {
  const total = cart.reduce((sum, item) => sum + Number(item.price), 0);

  return (
    <div className="cart-page">
      <h1>My Shopping Cart 🛒</h1>

      {cart.length === 0 ? (
        <div>
          <h3>Your Cart is Empty</h3>
          <button onClick={onBack}>Continue Shopping</button>
        </div>
      ) : (
        <>
          {cart.map((item, index) => (
            <div className="cart-item" key={index}>
              <h3>{item.name}</h3>
              <p>Price: ₹{item.price}</p>
              <button
                onClick={() =>
                  setCart((prev) => prev.filter((_, i) => i !== index))
                }
              >
                Remove
              </button>
            </div>
          ))}

          <h2>Total: ₹{total}</h2>
          <button onClick={onBack}>Continue Shopping</button>
          <button>Proceed to Booking</button>
        </>
      )}
    </div>
  );
}

export default Cart;
