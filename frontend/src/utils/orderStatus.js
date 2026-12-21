export const TRACK_STEPS = [
  "Order Placed",
  "Order Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

export const ALL_STATUSES = [...TRACK_STEPS, "Cancelled"];

export const STEP_DESCRIPTIONS = {
  "Order Placed": "Your order has been placed successfully.",
  "Order Confirmed": "Your order has been confirmed by the seller.",
  Packed: "Your saree has been packed and is ready for dispatch.",
  Shipped: "Your order has been shipped.",
  "Out for Delivery": "Your order is out for delivery and will reach you soon.",
  Delivered: "Your order has been delivered.",
};

export const statusClasses = (status) => {
  if (status === "Delivered") return "bg-green-100 text-green-800";
  if (status === "Cancelled") return "bg-red-100 text-red-700";
  if (status === "Shipped" || status === "Out for Delivery")
    return "bg-blue-100 text-blue-800";
  return "bg-blush text-maroon";
};

export const formatDateTime = (date) =>
  date
    ? new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

export const shortId = (id) => id.slice(-8).toUpperCase();