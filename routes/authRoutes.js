import express from "express";
const router = express.Router();
import {
    authUser,
    registerUser,
    getUserProfile,
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

router.post("/", registerUser);
router.post("/login", authUser);
router.get("/profile", protect, getUserProfile);

export default router;
