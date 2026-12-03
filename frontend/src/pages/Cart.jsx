import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Cart() {
  const { cart, removeFromCart, updateQuantity, totalPrice } = useCart();

  if (cart.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-lg">Aapka cart khaali hai.</p>
        <Link to="/products" className="text-maroon underline">
          Sarees dekho
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-maroon mb-6">Your Cart</h1>

      <div className="space-y-4">
        {cart.map((item) => (
          <div
            key={item._id}
            className="bg-white p-4 rounded-lg shadow flex items-center justify-between gap-4"
          >
            <div>
              <h3 className="font-semibold text-maroon">{item.name}</h3>
              <p className="text-gold font-bold">₹{item.price}</p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => updateQuantity(item._id, item.quantity - 1)}
                className="px-3 py-1 border rounded"
              >
                -
              </button>
              <span>{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item._id, item.quantity + 1)}
                className="px-3 py-1 border rounded"
              >
                +
              </button>
            </div>

            <button
              onClick={() => removeFromCart(item._id)}
              className="text-red-600"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6 text-right">
        <p className="text-2xl font-bold">Total: ₹{totalPrice}</p>
        <Link
          to="/checkout"
          className="inline-block mt-4 bg-maroon text-cream px-6 py-2 rounded hover:bg-gold"
        >
          Checkout
        </Link>
      </div>
    </div>
  );
}

export default Cart;