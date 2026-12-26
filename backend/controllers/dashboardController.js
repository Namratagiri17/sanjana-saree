import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

const IST_OFFSET = 5.5 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// Sale wahi maana jaata hai jo Paid ho aur Cancelled na ho
const SOLD = { paymentStatus: "Paid", orderStatus: { $ne: "Cancelled" } };

// Abhi system mein refund/return ka record nahi hai
const REFUNDS = 0;

const NEW_STATUSES = ["Order Placed", "Pending"];
const PENDING_STATUSES = [...NEW_STATUSES, "Order Confirmed", "Packed"];

const startOfIstDay = (date = new Date()) => {
  const t = new Date(date.getTime() + IST_OFFSET);
  return new Date(
    Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()) - IST_OFFSET
  );
};

// Query se date range nikalta hai. null ka matlab all time.
const getRange = (query) => {
  const { range = "all", from, to } = query;
  const now = new Date();
  const today = startOfIstDay(now);
  const t = new Date(now.getTime() + IST_OFFSET);

  switch (range) {
    case "all":
      return null;
    case "today":
      return { start: today, end: now };
    case "7d":
      return { start: new Date(today.getTime() - 6 * DAY), end: now };
    case "30d":
      return { start: new Date(today.getTime() - 29 * DAY), end: now };
    case "month":
      return {
        start: new Date(
          Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), 1) - IST_OFFSET
        ),
        end: now,
      };
    case "year":
      return {
        start: new Date(Date.UTC(t.getUTCFullYear(), 0, 1) - IST_OFFSET),
        end: now,
      };
    case "custom": {
      if (!ISO_DATE.test(from || "") || !ISO_DATE.test(to || "")) {
        throw new Error("INVALID_RANGE");
      }
      const start = new Date(`${from}T00:00:00+05:30`);
      const end = new Date(`${to}T23:59:59.999+05:30`);
      if (isNaN(start) || isNaN(end) || start > end) {
        throw new Error("INVALID_RANGE");
      }
      return { start, end };
    }
    default:
      throw new Error("INVALID_RANGE");
  }
};

const rangeMatch = (range) =>
  range ? { createdAt: { $gte: range.start, $lte: range.end } } : {};

const getThreshold = (query) => {
  const n = parseInt(query.threshold, 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 1000) : 5;
};

const getLimit = (query, fallback, max) => {
  const n = parseInt(query.limit, 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : fallback;
};

const sendError = (res, error) => {
  if (error.message === "INVALID_RANGE") {
    return res.status(400).json({ message: "Invalid date range" });
  }
  return res.status(500).json({ message: error.message });
};

const sumOf = (rows, field = "total") => rows[0]?.[field] || 0;

// Summary cards ka data
export const getOverview = async (req, res) => {
  try {
    const range = getRange(req.query);
    const dateMatch = rangeMatch(range);
    const threshold = getThreshold(req.query);

    const [
      statusRows,
      salesRows,
      unpaidRows,
      allSalesRows,
      allOrders,
      totalProducts,
      lowStock,
      outOfStock,
      totalCustomers,
      newCustomers,
    ] = await Promise.all([
      Order.aggregate([
        { $match: dateMatch },
        { $group: { _id: "$orderStatus", count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { ...dateMatch, ...SOLD } },
        { $group: { _id: null, total: { $sum: "$totalAmount" }, count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        {
          $match: {
            ...dateMatch,
            paymentStatus: "Pending",
            orderStatus: { $ne: "Cancelled" },
          },
        },
        { $group: { _id: null, total: { $sum: "$totalAmount" }, count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: SOLD },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Order.countDocuments(),
      Product.countDocuments(),
      Product.countDocuments({ stock: { $gt: 0, $lt: threshold } }),
      Product.countDocuments({ stock: { $lte: 0 } }),
      User.countDocuments({ role: "user" }),
      range
        ? User.countDocuments({ role: "user", ...dateMatch })
        : Promise.resolve(null),
    ]);

    const by = Object.fromEntries(statusRows.map((r) => [r._id, r.count]));
    const count = (names) => names.reduce((s, n) => s + (by[n] || 0), 0);
    const totalInRange = statusRows.reduce((s, r) => s + r.count, 0);
    const salesTotal = sumOf(salesRows);

    res.json({
      range: range ? { start: range.start, end: range.end } : null,
      orders: {
        total: totalInRange,
        new: count(NEW_STATUSES),
        pending: count(PENDING_STATUSES),
        cancelled: count(["Cancelled"]),
        allTime: allOrders,
      },
      sales: {
        total: salesTotal,
        net: salesTotal - REFUNDS,
        paidOrders: sumOf(salesRows, "count"),
        pendingPayment: sumOf(unpaidRows),
        pendingPaymentOrders: sumOf(unpaidRows, "count"),
        allTime: sumOf(allSalesRows),
      },
      products: { total: totalProducts, lowStock, outOfStock, threshold },
      customers: { total: totalCustomers, newInRange: newCustomers },
    });
  } catch (error) {
    sendError(res, error);
  }
};

const FORMATS = {
  daily: "%Y-%m-%d",
  weekly: "%G-W%V",
  monthly: "%Y-%m",
  yearly: "%Y",
};
const DEFAULT_WINDOW = { daily: 30 * DAY, weekly: 84 * DAY, monthly: 365 * DAY };

// Chart ke liye sales (daily / weekly / monthly / yearly)
export const getSales = async (req, res) => {
  try {
    const period = FORMATS[req.query.period] ? req.query.period : "daily";
    let range = getRange(req.query);

    // All time par chart ko chhota rakhne ke liye default window
    if (!range && period !== "yearly") {
      const now = new Date();
      range = {
        start: new Date(
          startOfIstDay(now).getTime() - DEFAULT_WINDOW[period] + DAY
        ),
        end: now,
      };
    }

    const rows = await Order.aggregate([
      { $match: { ...rangeMatch(range), ...SOLD } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: FORMATS[period],
              date: "$createdAt",
              timezone: "Asia/Kolkata",
            },
          },
          sales: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const points = rows.map((r) => ({
      label: r._id,
      sales: r.sales,
      orders: r.orders,
    }));

    res.json({
      period,
      points,
      totalSales: points.reduce((s, p) => s + p.sales, 0),
      totalOrders: points.reduce((s, p) => s + p.orders, 0),
    });
  } catch (error) {
    sendError(res, error);
  }
};

// Top selling sarees
export const getTopProducts = async (req, res) => {
  try {
    const range = getRange(req.query);
    const limit = getLimit(req.query, 5, 10);

    const rows = await Order.aggregate([
      { $match: { ...rangeMatch(range), ...SOLD } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          name: { $first: "$items.name" },
          image: { $first: "$items.image" },
          quantity: { $sum: "$items.quantity" },
          revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
        },
      },
      { $sort: { quantity: -1, revenue: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
    ]);

    res.json(
      rows.map((r) => ({
        productId: r._id,
        name: r.product?.name || r.name,
        category: r.product
          ? `${r.product.fabric} • ${r.product.occasion}`
          : "Removed product",
        image: r.product?.images?.[0] || r.image || "",
        quantity: r.quantity,
        revenue: r.revenue,
      }))
    );
  } catch (error) {
    sendError(res, error);
  }
};

// Low stock aur out of stock sarees
export const getLowStock = async (req, res) => {
  try {
    const threshold = getThreshold(req.query);

    const products = await Product.find({ stock: { $lt: threshold } })
      .sort({ stock: 1, name: 1 })
      .select("name images stock fabric occasion");

    res.json({
      threshold,
      products: products.map((p) => ({
        _id: p._id,
        productId: p._id.toString().slice(-8).toUpperCase(),
        name: p.name,
        image: p.images?.[0] || "",
        stock: p.stock,
        status: p.stock <= 0 ? "Out of Stock" : "Low Stock",
      })),
    });
  } catch (error) {
    sendError(res, error);
  }
};

// Sabse naye orders
export const getRecentOrders = async (req, res) => {
  try {
    const limit = getLimit(req.query, 10, 10);

    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("user", "name email")
      .select("user totalAmount paymentMethod paymentStatus orderStatus createdAt");

    res.json(
      orders.map((o) => ({
        _id: o._id,
        orderId: o._id.toString().slice(-8).toUpperCase(),
        customer: o.user?.name || "Deleted user",
        createdAt: o.createdAt,
        totalAmount: o.totalAmount,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        orderStatus: o.orderStatus === "Pending" ? "Order Placed" : o.orderStatus,
      }))
    );
  } catch (error) {
    sendError(res, error);
  }
};

// Customers aur unke orders ka summary
export const getCustomers = async (req, res) => {
  try {
    const [stats, users] = await Promise.all([
      Order.aggregate([
        {
          $group: {
            _id: "$user",
            orderCount: { $sum: 1 },
            lastOrder: { $max: "$createdAt" },
            spent: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$paymentStatus", "Paid"] },
                      { $ne: ["$orderStatus", "Cancelled"] },
                    ],
                  },
                  "$totalAmount",
                  0,
                ],
              },
            },
          },
        },
      ]),
      User.find({ role: "user" })
        .select("name email createdAt")
        .sort({ createdAt: -1 }),
    ]);

    const byUser = new Map(stats.map((s) => [s._id.toString(), s]));

    res.json(
      users.map((u) => {
        const s = byUser.get(u._id.toString());
        return {
          _id: u._id,
          name: u.name,
          email: u.email,
          joinedAt: u.createdAt,
          orderCount: s?.orderCount || 0,
          totalSpent: s?.spent || 0,
          lastOrder: s?.lastOrder || null,
        };
      })
    );
  } catch (error) {
    sendError(res, error);
  }
};