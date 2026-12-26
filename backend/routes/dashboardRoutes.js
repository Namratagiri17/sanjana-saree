import express from "express";
import {
  getOverview,
  getSales,
  getTopProducts,
  getLowStock,
  getRecentOrders,
  getCustomers,
} from "../controllers/dashboardController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Dashboard ke saare routes sirf admin ke liye
router.use(protect, adminOnly);

router.get("/overview", getOverview);
router.get("/sales", getSales);
router.get("/top-products", getTopProducts);
router.get("/low-stock", getLowStock);
router.get("/recent-orders", getRecentOrders);
router.get("/customers", getCustomers);

export default router;