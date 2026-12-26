export const formatRupees = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);

export const compactRupees = (n) => {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}k`;
  return `₹${Math.round(n)}`;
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
    : "-";

export const shortId = (id) => String(id).slice(-8).toUpperCase();

export const statusBadge = (status) => {
  if (status === "Delivered" || status === "Paid")
    return "bg-green-100 text-green-800";
  if (status === "Cancelled") return "bg-red-100 text-red-700";
  if (status === "Shipped" || status === "Out for Delivery")
    return "bg-blue-100 text-blue-800";
  return "bg-blush text-maroon";
};

export const stockInfo = (stock, threshold = 5) => {
  if (stock <= 0) return { label: "Out of Stock", cls: "bg-red-100 text-red-700" };
  if (stock < threshold)
    return { label: "Low Stock", cls: "bg-yellow-100 text-yellow-800" };
  return { label: "In Stock", cls: "bg-green-100 text-green-800" };
};

export const RANGE_OPTIONS = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "month", label: "This Month" },
  { value: "year", label: "This Year" },
  { value: "custom", label: "Custom Date Range" },
];

// Backend ko bhejne wale params
export const rangeParams = (f) => {
  if (f.range === "custom") {
    return f.from && f.to
      ? { range: "custom", from: f.from, to: f.to }
      : { range: "all" };
  }
  return { range: f.range };
};

// Screen par dikhane wala naam
export const rangeTitle = (f) => {
  if (f.range === "custom" && f.from && f.to) return `${f.from} to ${f.to}`;
  if (f.range === "custom") return "All Time";
  return RANGE_OPTIONS.find((o) => o.value === f.range)?.label || "All Time";
};