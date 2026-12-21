import Review from "../models/Review.js";

// Ek saree ke saare reviews dekhna (sab ke liye)
export const getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId }).sort({
      createdAt: -1,
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Homepage ke liye sabse naye reviews
export const getLatestReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate("product", "name");
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Review likhna (login user)
export const createReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || !comment) {
      return res.status(400).json({ message: "Rating aur comment dono likho" });
    }

    const alreadyReviewed = await Review.findOne({
      user: req.user._id,
      product: req.params.productId,
    });

    if (alreadyReviewed) {
      return res
        .status(400)
        .json({ message: "Aap is saree par pehle hi review de chuke ho" });
    }

    const review = await Review.create({
      user: req.user._id,
      product: req.params.productId,
      name: req.user.name,
      rating: Number(rating),
      comment,
    });

    res.status(201).json(review);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};