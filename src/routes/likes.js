import express from "express";
import { authenticateToken } from "../middleware/auth.js";
import { validateRequest, likeSchema } from "../utils/validation.js";
import {
	likePost,
	unlikePost,
	getPostLikes,
	getUserLikes,
} from "../controllers/likes.js";

const router = express.Router();

/**
 * Likes routes
 */

// POST /api/likes - Like a post
router.post("/", authenticateToken, validateRequest(likeSchema), likePost);

// DELETE /api/likes/:post_id - Unlike a post
router.delete("/:post_id", authenticateToken, unlikePost);

// GET /api/likes/post/:post_id - Get likes for a post
router.get("/post/:post_id", getPostLikes);

// GET /api/likes/user/:user_id - Get posts liked by a user
router.get("/user/:user_id", getUserLikes);

export default router;
