import express from "express";
import {
	validateRequest,
	userRegistrationSchema,
	userLoginSchema,
} from "../utils/validation.js";
import { register, login, getProfile } from "../controllers/auth.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

/**
 * Authentication routes
 */

// POST /api/auth/register - Register a new user
router.post("/register", validateRequest(userRegistrationSchema), register);

// POST /api/auth/login - Login user
router.post("/login", validateRequest(userLoginSchema), login);

// GET /api/auth/profile - Get current user profile (protected)
router.get("/profile", authenticateToken, getProfile);

export default router;
