import {
	createComment,
	updateComment,
	deleteComment,
	getPostComments,
	getCommentById,
} from "../models/comment.js";
import { getPostById } from "../models/post.js";
import logger from "../utils/logger.js";

/**
 * Create a new comment on a post
 */
const createCommentHandler = async (req, res) => {
	try {
		const { post_id, content } = req.body;
		const user_id = req.user.id;

		// Validate that post exists and comments are enabled
		const post = await getPostById(post_id);
		if (!post) {
			return res.status(404).json({ 
				error: "Post not found",
				message: "The specified post does not exist or has been deleted"
			});
		}

		if (!post.comments_enabled) {
			return res.status(403).json({ 
				error: "Comments are disabled for this post",
				message: "The author has disabled comments for this post"
			});
		}

		// Create comment
		const comment = await createComment({ post_id, user_id, content });

		logger.verbose(`Comment created by user ${user_id} on post ${post_id}`);

		res.status(201).json({
			message: "Comment created successfully",
			comment: {
				...comment,
				username: req.user.username,
				full_name: req.user.full_name,
			},
		});
	} catch (error) {
		logger.critical("Create comment error:", error);
		res.status(500).json({ 
			error: "Internal Server Error",
			message: "An unexpected error occurred while creating the comment"
		});
	}
};

/**
 * Update a comment
 */
const updateCommentHandler = async (req, res) => {
	try {
		const { comment_id } = req.params;
		const { content } = req.body;
		const user_id = req.user.id;

		// Check if comment exists and belongs to user
		const existingComment = await getCommentById(comment_id);
		if (!existingComment) {
			return res.status(404).json({ error: "Comment not found" });
		}

		if (existingComment.user_id !== user_id) {
			return res.status(403).json({ error: "Not authorized to update this comment" });
		}

		// Update comment
		const updatedComment = await updateComment(comment_id, content);

		logger.verbose(`Comment ${comment_id} updated by user ${user_id}`);

		res.json({
			message: "Comment updated successfully",
			comment: updatedComment,
		});
	} catch (error) {
		logger.critical("Update comment error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Delete a comment
 */
const deleteCommentHandler = async (req, res) => {
	try {
		const { comment_id } = req.params;
		const user_id = req.user.id;

		// Check if comment exists and belongs to user
		const existingComment = await getCommentById(comment_id);
		if (!existingComment) {
			return res.status(404).json({ error: "Comment not found" });
		}

		if (existingComment.user_id !== user_id) {
			return res.status(403).json({ error: "Not authorized to delete this comment" });
		}

		// Delete comment
		await deleteComment(comment_id);

		logger.verbose(`Comment ${comment_id} deleted by user ${user_id}`);

		res.json({ message: "Comment deleted successfully" });
	} catch (error) {
		logger.critical("Delete comment error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get comments for a post
 */
const getPostCommentsHandler = async (req, res) => {
	try {
		const { post_id } = req.params;
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 20;
		const offset = (page - 1) * limit;

		// Check if post exists
		const post = await getPostById(post_id);
		if (!post) {
			return res.status(404).json({ error: "Post not found" });
		}

		// Get comments
		const comments = await getPostComments(post_id, limit, offset);

		res.json({
			comments,
			pagination: {
				page,
				limit,
				hasMore: comments.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Get post comments error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

export {
	createCommentHandler as createComment,
	updateCommentHandler as updateComment,
	deleteCommentHandler as deleteComment,
	getPostCommentsHandler as getPostComments,
};
