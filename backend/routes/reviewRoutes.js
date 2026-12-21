import express from "express";
import {
  getProductReviews,
  getLatestReviews,
  createReview,
} from "../controllers/reviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/latest", getLatestReviews);
router.get("/:productId", getProductReviews);
router.post("/:productId", protect, createReview);

export default router;