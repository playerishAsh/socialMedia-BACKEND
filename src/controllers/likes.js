import {
	likePost,
	unlikePost,
	getPostLikes,
	getUserLikes,
	hasUserLikedPost,
} from "../models/like.js";
import { getPostById } from "../models/post.js";
import logger from "../utils/logger.js";

// Simple rate limiting storage (in production, use Redis or similar)
const rateLimitStore = new Map();

/**
 * Like a post
 */
const likePostHandler = async (req, res) => {
	try {
		const { post_id } = req.body;
		const user_id = req.user.id;

		// Simple rate limiting: max 10 likes per minute per user
		const now = Date.now();
		const userKey = `like_${user_id}`;
		const userActions = rateLimitStore.get(userKey) || [];
		const oneMinuteAgo = now - 60000;
		
		// Clean old entries
		const recentActions = userActions.filter(timestamp => timestamp > oneMinuteAgo);
		
		if (recentActions.length >= 10) {
			return res.status(429).json({
				error: "Rate limit exceeded",
				message: "Too many like requests. Please try again later",
				retryAfter: 60
			});
		}
		
		// Update rate limit store
		recentActions.push(now);
		rateLimitStore.set(userKey, recentActions);

		// Check if post exists
		const post = await getPostById(post_id);
		if (!post) {
			return res.status(404).json({ 
				error: "Post not found",
				message: "The specified post does not exist or has been deleted"
			});
		}

		// Check if user already liked the post
		const alreadyLiked = await hasUserLikedPost(post_id, user_id);
		if (alreadyLiked) {
			return res.status(400).json({ 
				error: "Post already liked",
				message: "You have already liked this post"
			});
		}

		// Like the post
		const like = await likePost(post_id, user_id);

		logger.verbose(`Post ${post_id} liked by user ${user_id}`);

		res.status(201).json({
			message: "Post liked successfully",
			like,
		});
	} catch (error) {
		logger.critical("Like post error:", error);
		res.status(500).json({ 
			error: "Internal Server Error",
			message: "An unexpected error occurred while liking the post"
		});
	}
};

/**
 * Unlike a post
 */
const unlikePostHandler = async (req, res) => {
	try {
		const { post_id } = req.params;
		const user_id = req.user.id;

		// Check if post exists
		const post = await getPostById(post_id);
		if (!post) {
			return res.status(404).json({ error: "Post not found" });
		}

		// Check if user has liked the post
		const hasLiked = await hasUserLikedPost(post_id, user_id);
		if (!hasLiked) {
			return res.status(400).json({ error: "Post not liked yet" });
		}

		// Unlike the post
		await unlikePost(post_id, user_id);

		logger.verbose(`Post ${post_id} unliked by user ${user_id}`);

		res.json({ message: "Post unliked successfully" });
	} catch (error) {
		logger.critical("Unlike post error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get likes for a post
 */
const getPostLikesHandler = async (req, res) => {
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

		// Get likes
		const likes = await getPostLikes(post_id, limit, offset);

		res.json({
			likes,
			pagination: {
				page,
				limit,
				hasMore: likes.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Get post likes error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get posts liked by a user
 */
const getUserLikesHandler = async (req, res) => {
	try {
		const { user_id } = req.params;
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 20;
		const offset = (page - 1) * limit;

		// Get liked posts
		const likedPosts = await getUserLikes(user_id, limit, offset);

		res.json({
			likedPosts,
			pagination: {
				page,
				limit,
				hasMore: likedPosts.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Get user likes error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

export {
	likePostHandler as likePost,
	unlikePostHandler as unlikePost,
	getPostLikesHandler as getPostLikes,
	getUserLikesHandler as getUserLikes,
};
