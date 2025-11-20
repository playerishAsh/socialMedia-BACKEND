import { query } from "../utils/database.js";

/**
 * Comment model for managing post comments
 */

/**
 * Create a new comment
 * @param {Object} commentData - Comment data
 * @param {number} commentData.post_id - ID of the post
 * @param {number} commentData.user_id - ID of the user
 * @param {string} commentData.content - Comment content
 * @returns {Promise<Object>} Created comment
 */
const createComment = async ({ post_id, user_id, content }) => {
	const result = await query(
		`INSERT INTO comments (post_id, user_id, content)
		 VALUES ($1, $2, $3)
		 RETURNING id, post_id, user_id, content, created_at`,
		[post_id, user_id, content]
	);
	return result.rows[0];
};

/**
 * Update a comment
 * @param {number} commentId - Comment ID
 * @param {string} content - Updated content
 * @returns {Promise<Object>} Updated comment
 */
const updateComment = async (commentId, content) => {
	const result = await query(
		`UPDATE comments 
		 SET content = $1, updated_at = CURRENT_TIMESTAMP
		 WHERE id = $2 AND is_deleted = FALSE
		 RETURNING id, post_id, user_id, content, updated_at`,
		[content, commentId]
	);
	return result.rows[0];
};

/**
 * Delete a comment (soft delete)
 * @param {number} commentId - Comment ID
 * @returns {Promise<boolean>} Success status
 */
const deleteComment = async (commentId) => {
	const result = await query(
		`UPDATE comments 
		 SET is_deleted = TRUE, updated_at = CURRENT_TIMESTAMP
		 WHERE id = $1 AND is_deleted = FALSE`,
		[commentId]
	);
	return result.rowCount > 0;
};

/**
 * Get comments for a post
 * @param {number} postId - Post ID
 * @param {number} limit - Number of comments to return
 * @param {number} offset - Number of comments to skip
 * @returns {Promise<Array>} Comments with user info
 */
const getPostComments = async (postId, limit = 20, offset = 0) => {
	const result = await query(
		`SELECT c.id, c.content, c.created_at, c.updated_at,
				u.id as user_id, u.username, u.full_name, u.bio, u.profile_image_url
		 FROM comments c
		 JOIN users u ON c.user_id = u.id
		 WHERE c.post_id = $1 AND c.is_deleted = FALSE AND u.is_deleted = FALSE
		 ORDER BY c.created_at ASC
		 LIMIT $2 OFFSET $3`,
		[postId, limit, offset]
	);
	return result.rows;
};

/**
 * Get a comment by ID
 * @param {number} commentId - Comment ID
 * @returns {Promise<Object>} Comment data
 */
const getCommentById = async (commentId) => {
	const result = await query(
		`SELECT c.*, u.username, u.full_name, u.bio, u.profile_image_url
		 FROM comments c
		 JOIN users u ON c.user_id = u.id
		 WHERE c.id = $1 AND c.is_deleted = FALSE AND u.is_deleted = FALSE`,
		[commentId]
	);
	return result.rows[0];
};

/**
 * Get comment count for a post
 * @param {number} postId - Post ID
 * @returns {Promise<number>} Comment count
 */
const getCommentCount = async (postId) => {
	const result = await query(
		`SELECT COUNT(*) as count
		 FROM comments
		 WHERE post_id = $1 AND is_deleted = FALSE`,
		[postId]
	);
	return parseInt(result.rows[0].count);
};

export {
	createComment,
	updateComment,
	deleteComment,
	getPostComments,
	getCommentById,
	getCommentCount,
};
