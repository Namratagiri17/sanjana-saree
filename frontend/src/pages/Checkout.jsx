import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function Checkout() {
  const { user } = useAuth();
  const { cart, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    name: user?.name || "",
    phone: "",
    street: "",
    city: "",
    pincode: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const items = cart.map((item) => ({
        product: item._id,
        quantity: item.quantity,
      }));

      await API.post("/orders", { items, address });
      clearCart();
      navigate("/orders");
    } catch (err) {
      setError(err.response?.data?.message || "Order place nahi ho paya");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="p-8 text-center">
        <p className="text-lg">Order karne ke liye pehle login karo.</p>
        <Link to="/login" className="text-maroon underline">
          Login karo
        </Link>
      </div>
    );
  }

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
    <div className="max-w-5xl mx-auto p-6 grid md:grid-cols-2 gap-8">
      <div>
        <h1 className="text-2xl font-bold text-maroon mb-4">Delivery Address</h1>

        {error && <p className="mb-4 text-red-600">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="name"
            placeholder="Full name"
            value={address.name}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
          <input
            name="phone"
            placeholder="Phone number"
            value={address.phone}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
          <input
            name="street"
            placeholder="Address (house, street, area)"
            value={address.street}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
          <input
            name="city"
            placeholder="City"
            value={address.city}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
          <input
            name="pincode"
            placeholder="Pincode"
            value={address.pincode}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />

          <p className="text-sm text-gray-600">
            Payment: Cash on Delivery (COD)
          </p>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-maroon text-cream py-2 rounded hover:bg-gold disabled:opacity-50"
          >
            {loading ? "Placing order..." : "Place Order"}
          </button>
        </form>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-maroon mb-4">Order Summary</h2>
        <div className="bg-white p-4 rounded-lg shadow space-y-2">
          {cart.map((item) => (
            <div key={item._id} className="flex justify-between">
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>₹{item.price * item.quantity}</span>
            </div>
          ))}
          <hr />
          <p className="text-xl font-bold text-right">Total: ₹{totalPrice}</p>
        </div>
      </div>
    </div>
  );
}

export default Checkout;