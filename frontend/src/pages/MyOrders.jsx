import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api";
import { useAuth } from "../context/AuthContext";
import { statusClasses, formatDateTime, shortId } from "../utils/orderStatus";

const NOT_CANCELLABLE_NOTE = [
  "Packed",
  "Shipped",
  "Out for Delivery",
];

function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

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

  const refreshOrders = async () => {
    try {
      const { data } = await API.get("/orders/my");
      setOrders(data);
    } catch {
      /* purani list rehne do */
    }
  };

  const handleCancel = async () => {
    setCancelling(true);
    setError("");
    setMessage("");
    try {
      const { data } = await API.put(`/orders/${confirmId}/cancel`);
      setMessage(
        data.note ? `${data.message} ${data.note}` : data.message
      );
      setOrders((prev) =>
        prev.map((o) => (o._id === data.order._id ? data.order : o))
      );
    } catch (err) {
      setError(err.response?.data?.message || "Order cancel nahi ho paya.");
      await refreshOrders();
    } finally {
      setCancelling(false);
      setConfirmId(null);
    }
  };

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

  if (orders === null && error) {
    return <p className="p-8 text-center text-red-600">{error}</p>;
  }
  if (orders === null) return <p className="p-8 text-center">Loading orders...</p>;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <h1 className="text-3xl font-bold text-maroon mb-6">My Orders</h1>

      {message && (
        <p className="mb-4 p-3 rounded bg-green-100 text-green-800">{message}</p>
      )}
      {error && (
        <p className="mb-4 p-3 rounded bg-red-100 text-red-700">{error}</p>
      )}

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
                  {order.orderStatus === "Cancelled"
                    ? "Order Cancelled"
                    : order.orderStatus}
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

                <div className="flex flex-wrap gap-2">
                  {order.canCancel && (
                    <button
                      onClick={() => {
                        setMessage("");
                        setError("");
                        setConfirmId(order._id);
                      }}
                      className="border border-red-600 text-red-600 px-5 py-2 rounded hover:bg-red-50"
                    >
                      Cancel Order
                    </button>
                  )}
                  <Link
                    to={`/orders/${order._id}/track`}
                    className="bg-maroon text-cream px-5 py-2 rounded hover:bg-gold"
                  >
                    Track Order
                  </Link>
                </div>
              </div>

              {order.orderStatus === "Cancelled" && order.cancelledAt && (
                <p className="mt-3 text-sm text-red-700">
                  Cancelled by {order.cancelledBy || "shop"} on{" "}
                  {formatDateTime(order.cancelledAt)}.
                </p>
              )}

              {NOT_CANCELLABLE_NOTE.includes(order.orderStatus) && (
                <p className="mt-3 text-sm text-gray-600">
                  Sorry, this order cannot be cancelled because it has already
                  been packed.
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {confirmId && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          onClick={() => !cancelling && setConfirmId(null)}
        >
          <div
            className="bg-white rounded-lg max-w-sm w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-maroon">Cancel Order</h3>
            <p className="mt-2 text-gray-700">
              Are you sure you want to cancel this order?
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setConfirmId(null)}
                disabled={cancelling}
                className="border px-4 py-2 rounded disabled:opacity-50"
              >
                No, keep order
              </button>
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:opacity-50"
              >
                {cancelling ? "Cancelling..." : "Yes, cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyOrders;