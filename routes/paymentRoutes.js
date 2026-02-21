import express from "express";
const router = express.Router();
import { createPaymentIntent } from "../controllers/paymentController.js";
import { protect } from "../middleware/auth.js";

router.post("/intent", protect, createPaymentIntent);

export default router;
