import express from "express";
import { authenticateToken } from "../middleware/auth.js";
import { validateRequest, updateProfileSchema } from "../utils/validation.js";
import {
	follow,
	unfollow,
	getMyFollowing,
	getMyFollowers,
	getUserFollowers,
	getUserFollowing,
	getFollowCounts,
	getUserProfile,
	updateProfile,
	searchUsers,
	getMyProfile,
} from "../controllers/users.js";

const router = express.Router();

/**
 * User-related routes
 */

// GET /api/users/search - Search users by name
router.get("/search", searchUsers);

// GET /api/users/me - Get current user's profile
router.get("/me", authenticateToken, getMyProfile);

// PUT /api/users/me - Update current user's profile
router.put("/me", authenticateToken, validateRequest(updateProfileSchema), updateProfile);

// GET /api/users/me/following - Get users that current user follows
router.get("/me/following", authenticateToken, getMyFollowing);

// GET /api/users/me/followers - Get users that follow current user
router.get("/me/followers", authenticateToken, getMyFollowers);

// GET /api/users/:user_id - Get user profile with follow status
router.get("/:user_id", getUserProfile);

// POST /api/users/:user_id/follow - Follow a user
router.post("/:user_id/follow", authenticateToken, follow);

// DELETE /api/users/:user_id/unfollow - Unfollow a user
router.delete("/:user_id/unfollow", authenticateToken, unfollow);

// GET /api/users/:user_id/followers - Get followers for a specific user
router.get("/:user_id/followers", getUserFollowers);

// GET /api/users/:user_id/following - Get users that a specific user follows
router.get("/:user_id/following", getUserFollowing);

// GET /api/users/:user_id/follow-counts - Get follow counts for a user
router.get("/:user_id/follow-counts", getFollowCounts);

export default router;
