import express from "express";
import { validateRequest, createPostSchema, updatePostSchema } from "../utils/validation.js";
import {
	create,
	getById,
	getAll,
	getFeed,
	getUserPosts,
	getMyPosts,
	update,
	remove,
	search,
} from "../controllers/posts.js";
import { authenticateToken, optionalAuth } from "../middleware/auth.js";

const router = express.Router();

/**
 * Posts routes
 */

// POST /api/posts - Create a new post
router.post("/", authenticateToken, validateRequest(createPostSchema), create);

// GET /api/posts - Get all posts (public feed)
router.get("/", getAll);

// GET /api/posts/feed - Get posts from followed users
router.get("/feed", authenticateToken, getFeed);

// GET /api/posts/search - Search posts
router.get("/search", search);

// GET /api/posts/my - Get current user's posts
router.get("/my", authenticateToken, getMyPosts);

// GET /api/posts/:post_id - Get a single post by ID
router.get("/:post_id", optionalAuth, getById);

// PUT /api/posts/:post_id - Update a post
router.put("/:post_id", authenticateToken, validateRequest(updatePostSchema), update);

// DELETE /api/posts/:post_id - Delete a post
router.delete("/:post_id", authenticateToken, remove);

// GET /api/posts/user/:user_id - Get posts by a specific user
router.get("/user/:user_id", optionalAuth, getUserPosts);

export default router;
