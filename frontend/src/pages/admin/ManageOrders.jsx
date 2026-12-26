import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../../api";
import { useAuth } from "../../context/AuthContext";
import {
  ALL_STATUSES,
  statusClasses,
  formatDateTime,
  shortId,
} from "../../utils/orderStatus";

function OrderCard({ order, onUpdate }) {
  const [nextStatus, setNextStatus] = useState("");
  const [note, setNote] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!nextStatus) return;
    if (
      nextStatus === "Cancelled" &&
      !window.confirm("Order cancel karna hai? Stock wapas add ho jaayega.")
    ) {
      return;
    }
    setSaving(true);
    const ok = await onUpdate(order._id, {
      orderStatus: nextStatus,
      description: note,
    });
    setSaving(false);
    if (ok) {
      setNextStatus("");
      setNote("");
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <div className="flex flex-wrap justify-between gap-2">
        <div>
          <p className="font-semibold text-maroon">Order #{shortId(order._id)}</p>
          <p className="text-sm text-gray-600">
            {order.user?.name} ({order.user?.email})
          </p>
          <p className="text-xs text-gray-500">{formatDateTime(order.createdAt)}</p>
        </div>
        <span
          className={`px-3 py-1 rounded text-sm font-semibold h-fit ${statusClasses(
            order.orderStatus
          )}`}
        >
          {order.orderStatus}
        </span>
      </div>

      <div className="mt-3 space-y-2">
        {order.items.map((item) => (
          <div key={item._id} className="flex items-center gap-3">
            <div className="h-12 w-12 rounded bg-blush overflow-hidden flex-shrink-0">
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
            <span className="flex-1">
              {item.name} × {item.quantity}
            </span>
            <span>₹{item.price * item.quantity}</span>
          </div>
        ))}
      </div>

      <hr className="my-3" />

      <p className="text-sm text-gray-600">
        Deliver to: {order.address.name}, {order.address.phone},{" "}
        {order.address.street}, {order.address.city} - {order.address.pincode}
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-bold">Total: ₹{order.totalAmount}</p>
          <p className="text-sm text-gray-600">Payment: {order.paymentMethod}</p>
        </div>

        <label className="text-sm">
          Payment status:{" "}
          <select
            value={order.paymentStatus}
            onChange={(e) =>
              onUpdate(order._id, { paymentStatus: e.target.value })
            }
            className="border rounded px-2 py-1"
          >
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
          </select>
        </label>
      </div>

{order.orderStatus === "Cancelled" && order.cancelledAt && (
        <p className="mt-3 text-sm text-red-700">
          Cancelled by {order.cancelledBy || "Admin"} on{" "}
          {formatDateTime(order.cancelledAt)}
        </p>
      )}
      <div className="mt-4 p-3 rounded bg-cream border">
        {order.allowedNext.length === 0 ? (
          <p className="text-sm text-gray-600">
            Ye order final status par hai, ab koi badlav nahi ho sakta.
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
              className="border rounded px-2 py-1 bg-white"
            >
              <option value="">Select next status</option>
              {order.allowedNext.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note (optional)"
              maxLength={300}
              className="border rounded px-2 py-1 flex-1 min-w-40 bg-white"
            />

            <button
              onClick={handleSave}
              disabled={!nextStatus || saving}
              className="bg-maroon text-cream px-4 py-1 rounded hover:bg-gold disabled:opacity-50"
            >
              {saving ? "Saving..." : "Update Status"}
            </button>
          </div>
        )}
      </div>

      <button
        onClick={() => setShowHistory(!showHistory)}
        className="mt-3 text-maroon underline text-sm"
      >
        {showHistory ? "Hide tracking history" : "View tracking history"}
      </button>

      {showHistory && (
        <ul className="mt-2 space-y-2 border-l-2 border-maroon pl-4">
          {order.trackingHistory.map((h, index) => (
            <li key={index} className="text-sm">
              <p className="font-semibold">{h.status}</p>
              <p className="text-gray-600">{h.description}</p>
              <p className="text-xs text-gray-500">
                {formatDateTime(h.date)} • by {h.updatedBy}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ManageOrders() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [orders, setOrders] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [reload, setReload] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;

    API.get("/orders", {
      params: {
        status: statusFilter || undefined,
        search: search.trim() || undefined,
      },
    })
      .then(({ data }) => {
        if (active) {
          setOrders(data);
          setError("");
        }
      })
      .catch(() => {
        if (active) setError("Orders load nahi ho paye.");
      });

    return () => {
      active = false;
    };
  }, [isAdmin, statusFilter, search, reload]);

  const updateOrder = async (id, changes) => {
    setError("");
    try {
      await API.put(`/orders/${id}`, changes);
      setMessage("Order update ho gaya.");
      setTimeout(() => setMessage(""), 3000);
      setReload((r) => r + 1);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Update nahi hua");
      return false;
    }
  };

  if (!isAdmin) {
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
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      <h1 className="text-3xl font-bold text-maroon mb-4">Manage Orders</h1>

      {message && (
        <p className="mb-4 p-3 rounded bg-green-100 text-green-800">{message}</p>
      )}
      {error && (
        <p className="mb-4 p-3 rounded bg-red-100 text-red-700">{error}</p>
      )}

      <div className="grid sm:grid-cols-2 gap-3 mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Order ID"
          className="border rounded px-3 py-2 bg-white"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border rounded px-3 py-2 bg-white"
        >
          <option value="">All statuses</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {orders === null ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <p>Koi order nahi mila.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order._id} order={order} onUpdate={updateOrder} />
          ))}
        </div>
      )}
    </div>
  );
}

export default ManageOrders;