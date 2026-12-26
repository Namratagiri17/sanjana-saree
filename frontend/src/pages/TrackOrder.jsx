import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../api";
import { useAuth } from "../context/AuthContext";
import {
  TRACK_STEPS,
  STEP_DESCRIPTIONS,
  statusClasses,
  formatDateTime,
  shortId,
} from "../utils/orderStatus";

function TrackOrder() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!user) return;
    let active = true;

    API.get(`/orders/${id}/tracking`)
      .then(({ data }) => {
        if (active) {
          setOrder(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Order load nahi ho paya.");
        }
      })
      .finally(() => {
        if (active) setRefreshing(false);
      });

    return () => {
      active = false;
    };
  }, [id, user, reload]);

  const handleRefresh = () => {
    setRefreshing(true);
    setReload((r) => r + 1);
  };

  if (!user) {
    return (
      <div className="p-8 text-center">
        <p className="text-lg">Order track karne ke liye login karo.</p>
        <Link to="/login" className="text-maroon underline">
          Login karo
        </Link>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600 mb-3">{error}</p>
        <Link to="/orders" className="text-maroon underline">
          ← Back to My Orders
        </Link>
      </div>
    );
  }

  if (!order) return <p className="p-8 text-center">Loading tracking details...</p>;

  const cancelled = order.orderStatus === "Cancelled";
  const delivered = order.orderStatus === "Delivered";
  const currentIndex = TRACK_STEPS.indexOf(order.orderStatus);
  const entryFor = (name) => order.trackingHistory.find((h) => h.status === name);
  const cancelEntry = entryFor("Cancelled");

  const steps = TRACK_STEPS.map((name, i) => {
    const entry = entryFor(name);
    let state = "pending";
    if (cancelled) {
      state = entry ? "done" : "pending";
    } else if (i < currentIndex || (i === currentIndex && delivered)) {
      state = "done";
    } else if (i === currentIndex) {
      state = "current";
    }
    return {
      name,
      state,
      date: entry?.date,
      description: entry?.description || STEP_DESCRIPTIONS[name],
    };
  });

  const circleClass = {
    done: "bg-green-600 text-white",
    current: "bg-maroon text-cream ring-4 ring-blush",
    pending: "bg-gray-200 text-gray-500",
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      <Link to="/orders" className="text-maroon hover:underline">
        ← Back to My Orders
      </Link>

      <div className="mt-4 bg-white p-4 md:p-6 rounded-lg shadow">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-maroon">
              Order #{shortId(order._id)}
            </h1>
            <p className="text-sm text-gray-600">
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Current status</p>
            <span
              className={`inline-block px-4 py-1 rounded text-base font-bold ${statusClasses(
                order.orderStatus
              )}`}
            >
              {order.orderStatus}
            </span>
          </div>
        </div>

        {cancelled && (
          <div className="mt-4 p-4 rounded bg-red-50 border border-red-200 text-red-700">
            <p className="font-semibold">This order has been cancelled.</p>
            {cancelEntry && (
              <p className="text-sm mt-1">
                Cancelled on {formatDateTime(cancelEntry.date)} by{" "}
                {cancelEntry.updateBy}. {cancelEntry.description}
              </p>
            )}
          </div>
        )}

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="mt-4 border border-maroon text-maroon px-4 py-1 rounded hover:bg-blush disabled:opacity-50"
        >
          {refreshing ? "Refreshing..." : "Refresh Status"}
        </button>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>

      <div className="mt-6 grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white p-4 md:p-6 rounded-lg shadow">
          <h2 className="text-xl font-bold text-maroon mb-5">Tracking</h2>

          <ol>
            {steps.map((step, i) => (
              <li key={step.name} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${circleClass[step.state]}`}
                  >
                    {step.state === "done" ? "✓" : i + 1}
                  </div>
                  {i < steps.length - 1 && (
                    <div
                      className={`w-0.5 flex-1 min-h-8 ${
                        step.state === "done" ? "bg-green-500" : "bg-gray-300"
                      }`}
                    />
                  )}
                </div>

                <div className="pb-6">
                  <p
                    className={`font-semibold ${
                      step.state === "pending" ? "text-gray-500" : "text-gray-900"
                    }`}
                  >
                    {step.name}
                  </p>
                  <p
                    className={`text-sm ${
                      step.state === "pending" ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    {step.description}
                  </p>
                  {step.date && step.state !== "pending" && (
                    <p className="text-xs text-gray-500 mt-1">
                      {formatDateTime(step.date)}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
          {cancelled && cancelEntry && (
            <div className="flex gap-4 mt-1">
              <div className="h-9 w-9 rounded-full bg-red-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                ✕
              </div>
              <div>
                <p className="font-semibold text-red-700">Order Cancelled</p>
                <p className="text-sm text-gray-600">{cancelEntry.description}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {formatDateTime(cancelEntry.date)} • by {cancelEntry.updatedBy}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-lg font-bold text-maroon mb-3">Items</h2>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={item._id} className="flex items-center gap-3">
                  <div className="h-14 w-14 rounded bg-blush overflow-hidden flex-shrink-0">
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
                  <div className="flex-1 text-sm">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-gray-600">
                      Qty {item.quantity} × ₹{item.price}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <hr className="my-3" />
            <p className="font-bold">Total: ₹{order.totalAmount}</p>
            <p className="text-sm text-gray-600">
              Payment: {order.paymentMethod} ({order.paymentStatus})
            </p>
          </div>

          <div className="bg-white p-4 rounded-lg shadow text-sm">
            <h2 className="text-lg font-bold text-maroon mb-2">Delivery Address</h2>
            <p>{order.address.name}</p>
            <p>{order.address.street}</p>
            <p>
              {order.address.city} - {order.address.pincode}
            </p>
            <p>Phone: {order.address.phone}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TrackOrder;