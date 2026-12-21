import mongoose from "mongoose";
import Order, { ORDER_STATUSES } from "../models/Order.js";
import Product from "../models/Product.js";

const STATUS_DESCRIPTIONS = {
  "Order Placed": "Your order has been placed successfully.",
  "Order Confirmed": "Your order has been confirmed by the seller.",
  Packed: "Your saree has been packed and is ready for dispatch.",
  Shipped: "Your order has been shipped.",
  "Out for Delivery": "Your order is out for delivery and will reach you soon.",
  Delivered: "Your order has been delivered.",
  Cancelled: "Your order has been cancelled.",
};

const FLOW = ORDER_STATUSES.filter((s) => s !== "Cancelled");
const CANCELLABLE_FROM = ["Order Placed", "Order Confirmed", "Packed"];

// Current status se agla kaunsa status allowed hai
const getAllowedNext = (current) => {
  const normalized = current === "Pending" ? "Order Placed" : current;
  if (normalized === "Delivered" || normalized === "Cancelled") return [];
  const index = FLOW.indexOf(normalized);
  const next = [];
  if (index !== -1 && index < FLOW.length - 1) next.push(FLOW[index + 1]);
  if (CANCELLABLE_FROM.includes(normalized)) next.push("Cancelled");
  return next;
};

// Order ko response ke liye taiyar karta hai (purane orders ke liye history bhi banata hai)
const withTracking = (order) => {
  const obj = order.toObject();
  if (obj.orderStatus === "Pending") obj.orderStatus = "Order Placed";
  if (!obj.trackingHistory || obj.trackingHistory.length === 0) {
    obj.trackingHistory = [
      {
        status: "Order Placed",
        description: STATUS_DESCRIPTIONS["Order Placed"],
        updatedBy: "System",
        date: obj.createdAt,
      },
    ];
  }
  obj.allowedNext = getAllowedNext(obj.orderStatus);
  return obj;
};

// Naya order place karna (login user)
export const createOrder = async (req, res) => {
  try {
    const { items, address } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    if (!address) {
      return res.status(400).json({ message: "Address is required" });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);

      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      if (product.stock < item.quantity) {
        return res
          .status(400)
          .json({ message: `${product.name} ka stock kam hai` });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.images?.[0] || "",
      });

      totalAmount += product.price * item.quantity;

      product.stock -= item.quantity;
      await product.save();
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      address,
      totalAmount,
      paymentMethod: "COD",
      orderStatus: "Order Placed",
      trackingHistory: [
        {
          status: "Order Placed",
          description: STATUS_DESCRIPTIONS["Order Placed"],
          updatedBy: "System",
          date: new Date(),
        },
      ],
    });

    res.status(201).json(withTracking(order));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Apne orders dekhna (login user)
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(orders.map(withTracking));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Ek order ki tracking (sirf order ka malik ya admin)
export const getOrderTracking = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const isOwner = order.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(withTracking(order));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Saare orders dekhna (admin), status filter aur order ID search ke saath
export const getAllOrders = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status) {
      if (!ORDER_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid status filter" });
      }
      filter.orderStatus =
        status === "Order Placed" ? { $in: ["Order Placed", "Pending"] } : status;
    }

    let orders = await Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    if (search) {
      const q = String(search).trim().toLowerCase();
      orders = orders.filter((o) => o._id.toString().includes(q));
    }

    res.json(orders.map(withTracking));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Order ki status badalna (admin)
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus, paymentStatus, description } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (!orderStatus && !paymentStatus) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    let cancelled = false;

    if (orderStatus) {
      if (!ORDER_STATUSES.includes(orderStatus)) {
        return res.status(400).json({ message: "Invalid order status" });
      }

      if (order.orderStatus === "Pending") order.orderStatus = "Order Placed";

      if (order.trackingHistory.length === 0) {
        order.trackingHistory.push({
          status: "Order Placed",
          description: STATUS_DESCRIPTIONS["Order Placed"],
          updatedBy: "System",
          date: order.createdAt,
        });
      }

      if (orderStatus === order.orderStatus) {
        return res
          .status(400)
          .json({ message: "Order is already in this status" });
      }

      const allowed = getAllowedNext(order.orderStatus);
      if (!allowed.includes(orderStatus)) {
        return res.status(400).json({
          message: `Cannot change status from ${order.orderStatus} to ${orderStatus}`,
        });
      }

      const note =
        typeof description === "string" ? description.trim().slice(0, 300) : "";

      order.orderStatus = orderStatus;
      order.trackingHistory.push({
        status: orderStatus,
        description: note || STATUS_DESCRIPTIONS[orderStatus],
        updatedBy: "Admin",
        updatedById: req.user._id,
        date: new Date(),
      });

      cancelled = orderStatus === "Cancelled";
    }

    if (paymentStatus) {
      if (!["Pending", "Paid"].includes(paymentStatus)) {
        return res.status(400).json({ message: "Invalid payment status" });
      }
      order.paymentStatus = paymentStatus;
    }

    await order.save();

    // Cancel hone par stock wapas add karna
    if (cancelled) {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity },
        });
      }
    }

    res.json(withTracking(order));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};