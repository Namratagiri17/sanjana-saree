import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../../api";
import { useAuth } from "../../context/AuthContext";

function ManageOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadOrders = async () => {
    try {
      const { data } = await API.get("/orders");
      setOrders(data);
    } catch {
      setError("Orders load nahi ho paye.");
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadOrders();
  }, []);

  const updateStatus = async (id, changes) => {
    setError("");
    setMessage("");
    try {
      await API.put(`/orders/${id}`, changes);
      setMessage("Order update ho gaya.");
      loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Update nahi hua");
    }
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="p-8 text-center">
        <p className="text-lg">Ye page sirf admin ke liye hai.</p>
        <Link to="/login" className="text-maroon underline">
          Login karo
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-maroon mb-6">Manage Orders</h1>

      {message && <p className="mb-4 text-green-700">{message}</p>}
      {error && <p className="mb-4 text-red-600">{error}</p>}

      {orders.length === 0 ? (
        <p>Abhi koi order nahi hai.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white p-4 rounded-lg shadow">
              <div className="flex justify-between flex-wrap gap-2">
                <div>
                  <p className="text-sm text-gray-600">Order ID: {order._id}</p>
                  <p className="font-semibold">
                    {order.user?.name} ({order.user?.email})
                  </p>
                </div>
                <p className="text-sm text-gray-600">
                  {new Date(order.createdAt).toLocaleString()}
                </p>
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

              <p className="text-sm text-gray-600">
                Deliver to: {order.address.name}, {order.address.phone},{" "}
                {order.address.street}, {order.address.city} -{" "}
                {order.address.pincode}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="font-bold">Total: ₹{order.totalAmount}</p>

                <div className="flex flex-wrap gap-3">
                  <label className="text-sm">
                    Order:{" "}
                    <select
                      value={order.orderStatus}
                      onChange={(e) =>
                        updateStatus(order._id, { orderStatus: e.target.value })
                      }
                      className="border rounded px-2 py-1"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </label>

                  <label className="text-sm">
                    Payment:{" "}
                    <select
                      value={order.paymentStatus}
                      onChange={(e) =>
                        updateStatus(order._id, { paymentStatus: e.target.value })
                      }
                      className="border rounded px-2 py-1"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ManageOrders;
