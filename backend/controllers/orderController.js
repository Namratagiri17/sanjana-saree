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

// Admin Packed tak cancel kar sakta hai, customer sirf Packed se pehle
const ADMIN_CANCELLABLE = ["Order Placed", "Order Confirmed", "Packed"];
const CUSTOMER_CANCELLABLE = ["Order Placed", "Order Confirmed"];

const normalize = (status) => (status === "Pending" ? "Order Placed" : status);

// Current status se agla kaunsa status admin ke liye allowed hai
const getAllowedNext = (current) => {
  const status = normalize(current);
  if (status === "Delivered" || status === "Cancelled") return [];
  const index = FLOW.indexOf(status);
  const next = [];
  if (index !== -1 && index < FLOW.length - 1) next.push(FLOW[index + 1]);
  if (ADMIN_CANCELLABLE.includes(status)) next.push("Cancelled");
  return next;
};

const initialEntry = (order) => ({
  status: "Order Placed",
  description: STATUS_DESCRIPTIONS["Order Placed"],
  updatedBy: "System",
  date: order.createdAt,
});

// Order ko response ke liye taiyar karta hai
const withTracking = (order) => {
  const obj = order.toObject();
  obj.orderStatus = normalize(obj.orderStatus);
  if (!obj.trackingHistory || obj.trackingHistory.length === 0) {
    obj.trackingHistory = [initialEntry(obj)];
  }
  obj.allowedNext = getAllowedNext(obj.orderStatus);
  obj.canCancel = CUSTOMER_CANCELLABLE.includes(obj.orderStatus);
  return obj;
};

/*
  Order cancel karne ka ek hi safe tareeka (customer aur admin dono ke liye).
  Order padhna, status badalna, tracking entry jodna aur stock wapas karna
  ek hi transaction mein hota hai. Agar koi aur us waqt order badal de
  (jaise admin Packed kar de), to transaction dobara chalta hai aur naya
  status dekhkar cancel mana kar deta hai. Stock sirf ek baar wapas aata hai.
*/
const cancelOrderAtomically = async ({
  orderId,
  ownerId,
  allowedFrom,
  actor,
  actorId,
  description,
}) => {
  const session = await mongoose.startSession();
  let outcome = { status: "not_found" };

  try {
    await session.withTransaction(async () => {
      outcome = { status: "not_found" };

      const filter = { _id: orderId };
      if (ownerId) filter.user = ownerId;

      const doc = await Order.findOne(filter).session(session);
      if (!doc) return;

      const current = normalize(doc.orderStatus);
      if (!allowedFrom.includes(current)) {
        outcome = { status: "not_allowed", current };
        return;
      }

      const now = new Date();
      const entries = [];
      if (doc.trackingHistory.length === 0) entries.push(initialEntry(doc));
      entries.push({
        status: "Cancelled",
        description,
        updatedBy: actor,
        updatedById: actorId,
        date: now,
      });

      const updated = await Order.findOneAndUpdate(
        {
          _id: doc._id,
          orderStatus: doc.orderStatus,
          stockRestored: { $ne: true },
        },
        {
          $set: {
            orderStatus: "Cancelled",
            cancelledAt: now,
            cancelledBy: actor,
            stockRestored: true,
          },
          $push: { trackingHistory: { $each: entries } },
        },
        { new: true, session }
      );

      if (!updated) {
        outcome = { status: "changed" };
        return;
      }

      for (const item of doc.items) {
        await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } },
          { session }
        );
      }

      outcome = { status: "ok", order: updated };
    });
  } finally {
    await session.endSession();
  }

  return outcome;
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

// Customer apna order cancel kare (sirf Packed se pehle)
export const cancelMyOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Order not found" });
    }

    const outcome = await cancelOrderAtomically({
      orderId: id,
      ownerId: req.user._id,
      allowedFrom: CUSTOMER_CANCELLABLE,
      actor: "Customer",
      actorId: req.user._id,
      description: "Order cancelled by the customer.",
    });

    if (outcome.status === "not_found") {
      return res.status(404).json({ message: "Order not found" });
    }

    if (outcome.status === "changed") {
      return res.status(409).json({
        message: "Order was just updated. Please refresh and try again.",
      });
    }

    if (outcome.status === "not_allowed") {
      const messages = {
        Cancelled: "This order is already cancelled.",
        Delivered: "Sorry, a delivered order cannot be cancelled.",
      };
      return res.status(400).json({
        message:
          messages[outcome.current] ||
          "Sorry, this order cannot be cancelled because it has already been packed.",
      });
    }

    const order = withTracking(outcome.order);
    res.json({
      message: "Your order has been cancelled successfully.",
      note:
        order.paymentStatus === "Paid"
          ? "No refund has been processed automatically. The shop will contact you about the payment."
          : "",
      order,
    });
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
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (!orderStatus && !paymentStatus) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    if (paymentStatus && !["Pending", "Paid"].includes(paymentStatus)) {
      return res.status(400).json({ message: "Invalid payment status" });
    }

    if (orderStatus) {
      if (!ORDER_STATUSES.includes(orderStatus)) {
        return res.status(400).json({ message: "Invalid order status" });
      }

      const order = await Order.findById(id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      const current = normalize(order.orderStatus);

      if (orderStatus === current) {
        return res
          .status(400)
          .json({ message: "Order is already in this status" });
      }

      if (!getAllowedNext(current).includes(orderStatus)) {
        return res.status(400).json({
          message: `Cannot change status from ${current} to ${orderStatus}`,
        });
      }

      const note =
        typeof description === "string" ? description.trim().slice(0, 300) : "";

      if (orderStatus === "Cancelled") {
        const outcome = await cancelOrderAtomically({
          orderId: id,
          allowedFrom: ADMIN_CANCELLABLE,
          actor: "Admin",
          actorId: req.user._id,
          description: note || "Order cancelled by the shop.",
        });

        if (outcome.status === "not_found") {
          return res.status(404).json({ message: "Order not found" });
        }
        if (outcome.status === "changed" || outcome.status === "not_allowed") {
          return res.status(409).json({
            message: "Order was just updated. Please refresh and try again.",
          });
        }
      } else {
        const entries = [];
        if (order.trackingHistory.length === 0) entries.push(initialEntry(order));
        entries.push({
          status: orderStatus,
          description: note || STATUS_DESCRIPTIONS[orderStatus],
          updatedBy: "Admin",
          updatedById: req.user._id,
          date: new Date(),
        });

        // Sirf tab badlega jab status abhi bhi wahi ho jo humne padha tha
        const updated = await Order.findOneAndUpdate(
          { _id: id, orderStatus: order.orderStatus },
          {
            $set: { orderStatus },
            $push: { trackingHistory: { $each: entries } },
          },
          { new: true }
        );

        if (!updated) {
          return res.status(409).json({
            message: "Order was just updated. Please refresh and try again.",
          });
        }
      }
    }

    if (paymentStatus) {
      const paid = await Order.findByIdAndUpdate(
        id,
        { $set: { paymentStatus } },
        { new: true }
      );
      if (!paid) {
        return res.status(404).json({ message: "Order not found" });
      }
    }

    const fresh = await Order.findById(id);
    res.json(withTracking(fresh));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};