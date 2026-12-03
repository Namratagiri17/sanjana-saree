import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api";
import { useAuth } from "../context/AuthContext";

function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      try {
        const { data } = await API.get("/orders/my");
        setOrders(data);
      } catch {
        setError("Orders load nahi ho paye.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  if (!user) {
    return (
      <div className="p-8 text-center">
        <p className="text-lg">Apne orders dekhne ke liye login karo.</p>
        <Link to="/login" className="text-maroon underline">
          Login karo
        </Link>
      </div>
    );
  }

  if (loading) return <p className="p-8 text-center">Loading orders...</p>;
  if (error) return <p className="p-8 text-center text-red-600">{error}</p>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-maroon mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <p>Aapne abhi tak koi order nahi kiya hai.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white p-4 rounded-lg shadow">
              <div className="flex justify-between flex-wrap gap-2">
                <p className="text-sm text-gray-600">
                  Order ID: {order._id}
                </p>
                <span className="px-3 py-1 rounded bg-blush text-maroon text-sm font-semibold">
                  {order.orderStatus}
                </span>
              </div>

              <div className="mt-3 space-y-1">
                {order.items.map((item) => (
                  <div key={item._id} className="flex justify-between">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <hr className="my-3" />

              <div className="flex justify-between flex-wrap gap-2 text-sm">
                <span>Payment: {order.paymentMethod} ({order.paymentStatus})</span>
                <span className="font-bold text-base">
                  Total: ₹{order.totalAmount}
                </span>
              </div>

              <p className="mt-2 text-sm text-gray-600">
                Deliver to: {order.address.name}, {order.address.street},{" "}
                {order.address.city} - {order.address.pincode}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyOrders;