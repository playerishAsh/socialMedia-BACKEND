import { query } from "../utils/database.js";

/**
 * Like model for managing post likes
 */

/**
 * Like a post
 * @param {number} post_id - Post ID
 * @param {number} user_id - User ID
 * @returns {Promise<Object>} Created like
 */
const likePost = async (post_id, user_id) => {
	const result = await query(
		`INSERT INTO likes (post_id, user_id)
		 VALUES ($1, $2)
		 ON CONFLICT (post_id, user_id) DO NOTHING
		 RETURNING id, post_id, user_id, created_at`,
		[post_id, user_id]
	);
	return result.rows[0];
};

/**
 * Unlike a post
 * @param {number} post_id - Post ID
 * @param {number} user_id - User ID
 * @returns {Promise<boolean>} Success status
 */
const unlikePost = async (post_id, user_id) => {
	const result = await query(
		`DELETE FROM likes
		 WHERE post_id = $1 AND user_id = $2`,
		[post_id, user_id]
	);
	return result.rowCount > 0;
};

/**
 * Get likes for a post
 * @param {number} post_id - Post ID
 * @param {number} limit - Number of likes to return
 * @param {number} offset - Number of likes to skip
 * @returns {Promise<Array>} Likes with user info
 */
const getPostLikes = async (post_id, limit = 20, offset = 0) => {
	const result = await query(
		`SELECT l.id, l.created_at, u.id as user_id, u.username, u.full_name
		 FROM likes l
		 JOIN users u ON l.user_id = u.id
		 WHERE l.post_id = $1 AND u.is_deleted = FALSE
		 ORDER BY l.created_at DESC
		 LIMIT $2 OFFSET $3`,
		[post_id, limit, offset]
	);
	return result.rows;
};

/**
 * Get posts liked by a user
 * @param {number} user_id - User ID
 * @param {number} limit - Number of posts to return
 * @param {number} offset - Number of posts to skip
 * @returns {Promise<Array>} Liked posts
 */
const getUserLikes = async (user_id, limit = 20, offset = 0) => {
	const result = await query(
		`SELECT p.id, p.content, p.media_url, p.created_at, p.updated_at,
				u.id as author_id, u.username as author_username, u.full_name as author_name,
				l.created_at as liked_at
		 FROM likes l
		 JOIN posts p ON l.post_id = p.id
		 JOIN users u ON p.user_id = u.id
		 WHERE l.user_id = $1 AND p.is_deleted = FALSE AND u.is_deleted = FALSE
		 ORDER BY l.created_at DESC
		 LIMIT $2 OFFSET $3`,
		[user_id, limit, offset]
	);
	return result.rows;
};

/**
 * Check if user has liked a post
 * @param {number} post_id - Post ID
 * @param {number} user_id - User ID
 * @returns {Promise<boolean>} Like status
 */
const hasUserLikedPost = async (post_id, user_id) => {
	const result = await query(
		`SELECT 1 FROM likes
		 WHERE post_id = $1 AND user_id = $2`,
		[post_id, user_id]
	);
	return result.rows.length > 0;
};

/**
 * Get like count for a post
 * @param {number} post_id - Post ID
 * @returns {Promise<number>} Like count
 */
const getLikeCount = async (post_id) => {
	const result = await query(
		`SELECT COUNT(*) as count
		 FROM likes
		 WHERE post_id = $1`,
		[post_id]
	);
	return parseInt(result.rows[0].count);
};

export {
	likePost,
	unlikePost,
	getPostLikes,
	getUserLikes,
	hasUserLikedPost,
	getLikeCount,
};
