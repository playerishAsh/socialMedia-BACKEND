import express from "express";
import { authenticateToken } from "../middleware/auth.js";
import { validateRequest, commentSchema } from "../utils/validation.js";
import Joi from "joi";
import {
	createComment,
	updateComment,
	deleteComment,
	getPostComments,
} from "../controllers/comments.js";

const router = express.Router();

/**
 * Comments routes
 */

// POST /api/comments - Create a comment on a post
router.post("/", authenticateToken, validateRequest(commentSchema), createComment);

// PUT /api/comments/:comment_id - Update a comment
router.put("/:comment_id", authenticateToken, validateRequest(Joi.object({
	content: Joi.string().min(1).max(500).required(),
})), updateComment);

// DELETE /api/comments/:comment_id - Delete a comment
router.delete("/:comment_id", authenticateToken, deleteComment);

// GET /api/comments/post/:post_id - Get comments for a post
router.get("/post/:post_id", getPostComments);

export default router;
