import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api";
import { useAuth } from "../context/AuthContext";
import { statusClasses, formatDateTime, shortId } from "../utils/orderStatus";

function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let active = true;

    API.get("/orders/my")
      .then(({ data }) => {
        if (active) setOrders(data);
      })
      .catch(() => {
        if (active) setError("Orders load nahi ho paye.");
      });

    return () => {
      active = false;
    };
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

  if (error) return <p className="p-8 text-center text-red-600">{error}</p>;
  if (orders === null) return <p className="p-8 text-center">Loading orders...</p>;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <h1 className="text-3xl font-bold text-maroon mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow text-center">
          <p className="mb-3">Aapne abhi tak koi order nahi kiya hai.</p>
          <Link to="/products" className="text-maroon underline">
            Sarees dekho
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white p-4 rounded-lg shadow">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-semibold text-maroon">
                    Order #{shortId(order._id)}
                  </p>
                  <p className="text-sm text-gray-600">
                    Placed on {formatDateTime(order.createdAt)}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded text-sm font-semibold h-fit ${statusClasses(
                    order.orderStatus
                  )}`}
                >
                  {order.orderStatus}
                </span>
              </div>

              <div className="mt-3 space-y-3">
                {order.items.map((item) => (
                  <div key={item._id} className="flex items-center gap-3">
                    <div className="h-16 w-16 rounded bg-blush overflow-hidden flex-shrink-0">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-600">
                        Qty: {item.quantity} × ₹{item.price}
                      </p>
                    </div>
                    <p className="font-semibold">₹{item.price * item.quantity}</p>
                  </div>
                ))}
              </div>

              <hr className="my-3" />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-gray-700">
                  <p>
                    Payment: {order.paymentMethod} ({order.paymentStatus})
                  </p>
                  <p className="font-bold text-base">
                    Total: ₹{order.totalAmount}
                  </p>
                </div>

                <Link
                  to={`/orders/${order._id}/track`}
                  className="bg-maroon text-cream px-5 py-2 rounded hover:bg-gold"
                >
                  Track Order
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyOrders;