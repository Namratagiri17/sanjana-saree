import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Review from "../models/Review.js";

// Har saree ke saath average rating aur review count jodta hai
const attachRatings = async (products) => {
  const ids = products.map((p) => p._id);
  const stats = await Review.aggregate([
    { $match: { product: { $in: ids } } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);
  const map = new Map(stats.map((s) => [s._id.toString(), s]));

  return products.map((p) => {
    const obj = p.toObject();
    const s = map.get(p._id.toString());
    obj.avgRating = s ? Math.round(s.avgRating * 10) / 10 : 0;
    obj.reviewCount = s ? s.reviewCount : 0;
    return obj;
  });
};

// Saari sarees (search, filters aur sorting ke saath)
export const getProducts = async (req, res) => {
  try {
    const { search, fabric, color, occasion, minPrice, maxPrice, sort } = req.query;

    const filter = {};

    if (search) {
      const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = { $regex: safe, $options: "i" };
      filter.$or = [
        { name: regex },
        { fabric: regex },
        { color: regex },
        { occasion: regex },
      ];
    }
    if (fabric) filter.fabric = { $regex: `^${fabric}$`, $options: "i" };
    if (color) filter.color = { $regex: `^${color}$`, $options: "i" };
    if (occasion) filter.occasion = occasion;

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    let sortOption = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { price: 1 };
    if (sort === "price_desc") sortOption = { price: -1 };

    const products = await Product.find(filter).sort(sortOption);
    res.json(await attachRatings(products));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Best selling sarees (asli orders ke hisaab se)
export const getBestSellers = async (req, res) => {
  try {
    const limit = 8;

    const sales = await Order.aggregate([
      { $match: { orderStatus: { $ne: "Cancelled" } } },
      { $unwind: "$items" },
      { $group: { _id: "$items.product", sold: { $sum: "$items.quantity" } } },
      { $sort: { sold: -1 } },
      { $limit: limit },
    ]);

    const ids = sales.map((s) => s._id);
    const found = await Product.find({ _id: { $in: ids } });
    const byId = new Map(found.map((p) => [p._id.toString(), p]));
    let list = ids.map((id) => byId.get(id.toString())).filter(Boolean);

    if (list.length < limit) {
      const extra = await Product.find({
        _id: { $nin: list.map((p) => p._id) },
      })
        .sort({ createdAt: -1 })
        .limit(limit - list.length);
      list = [...list, ...extra];
    }

    res.json(await attachRatings(list));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Ek saree ki detail
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Nayi saree add karna (admin)
export const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Saree edit karna (admin)
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Saree delete karna (admin)
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};