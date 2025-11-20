import { query } from "../utils/database.js";

/**
 * Post model for database operations
 */

/**
 * Create a new post
 * @param {Object} postData - Post data
 * @returns {Promise<Object>} Created post
 */
const createPost = async ({
  user_id,
  content,
  media_url,
  comments_enabled = true,
}) => {
  const result = await query(
    `INSERT INTO posts (user_id, content, media_url, comments_enabled, created_at, is_deleted)
     VALUES ($1, $2, $3, $4, NOW(), false)
     RETURNING id, user_id, content, media_url, comments_enabled, created_at`,
    [user_id, content, media_url, comments_enabled],
  );

  return result.rows[0];
};

/**
 * Get post by ID
 * @param {number} postId - Post ID
 * @returns {Promise<Object|null>} Post object or null
 */
const getPostById = async (postId) => {
  const result = await query(
    `SELECT p.*, u.username, u.full_name, u.bio, u.profile_image_url
     FROM posts p
     JOIN users u ON p.user_id = u.id
     WHERE p.id = $1`,
    [postId],
  );

  return result.rows[0] || null;
};

/**
 * Get posts by user ID
 * @param {number} userId - User ID
 * @param {number} limit - Number of posts to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of posts
 */
const getPostsByUserId = async (userId, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT p.*, u.username, u.full_name, u.bio, u.profile_image_url
     FROM posts p
     JOIN users u ON p.user_id = u.id
     WHERE p.user_id = $1
     ORDER BY p.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset],
  );

  return result.rows;
};

/**
 * Delete a post
 * @param {number} postId - Post ID
 * @param {number} userId - User ID (for ownership verification)
 * @returns {Promise<boolean>} Success status
 */
const deletePost = async (postId, userId) => {
  const result = await query(
    "UPDATE posts SET is_deleted = true WHERE id = $1 AND user_id = $2",
    [postId, userId],
  );

  return result.rowCount > 0;
};

/**
 * Update a post
 * @param {number} postId - Post ID
 * @param {number} userId - User ID (for ownership verification)
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object|null>} Updated post or null
 */
const updatePost = async (postId, userId, { content, media_url, comments_enabled }) => {
  const result = await query(
    `UPDATE posts 
     SET content = $1, media_url = $2, comments_enabled = $3, updated_at = CURRENT_TIMESTAMP
     WHERE id = $4 AND user_id = $5 AND is_deleted = false
     RETURNING id, user_id, content, media_url, comments_enabled, created_at, updated_at`,
    [content, media_url, comments_enabled, postId, userId]
  );

  return result.rows[0] || null;
};

/**
 * Get all posts with pagination (for feed)
 * @param {number} limit - Number of posts to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of posts with user info, likes and comments count
 */
const getAllPosts = async (limit = 20, offset = 0) => {
  const result = await query(
    `SELECT p.id, p.content, p.media_url, p.comments_enabled, p.created_at, p.updated_at,
            u.id as user_id, u.username, u.full_name, u.bio, u.profile_image_url,
            COALESCE(l.like_count, 0) as like_count,
            COALESCE(c.comment_count, 0) as comment_count
     FROM posts p
     JOIN users u ON p.user_id = u.id
     LEFT JOIN (
       SELECT post_id, COUNT(*) as like_count
       FROM likes
       GROUP BY post_id
     ) l ON p.id = l.post_id
     LEFT JOIN (
       SELECT post_id, COUNT(*) as comment_count
       FROM comments
       WHERE is_deleted = false
       GROUP BY post_id
     ) c ON p.id = c.post_id
     WHERE p.is_deleted = false AND u.is_deleted = false
     ORDER BY p.created_at DESC
     LIMIT $1 OFFSET $2`,
    [limit, offset]
  );

  return result.rows;
};

/**
 * Get feed posts from followed users
 * @param {number} userId - Current user ID
 * @param {number} limit - Number of posts to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of posts from followed users
 */
const getFeedPosts = async (userId, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT p.id, p.content, p.media_url, p.comments_enabled, p.created_at, p.updated_at,
            u.id as user_id, u.username, u.full_name, u.bio, u.profile_image_url,
            COALESCE(l.like_count, 0) as like_count,
            COALESCE(c.comment_count, 0) as comment_count
     FROM posts p
     JOIN users u ON p.user_id = u.id
     JOIN follows f ON p.user_id = f.following_id
     LEFT JOIN (
       SELECT post_id, COUNT(*) as like_count
       FROM likes
       GROUP BY post_id
     ) l ON p.id = l.post_id
     LEFT JOIN (
       SELECT post_id, COUNT(*) as comment_count
       FROM comments
       WHERE is_deleted = false
       GROUP BY post_id
     ) c ON p.id = c.post_id
     WHERE f.follower_id = $1 AND p.is_deleted = false AND u.is_deleted = false
     ORDER BY p.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return result.rows;
};

/**
 * Search posts by content
 * @param {string} searchTerm - Search term
 * @param {number} limit - Number of posts to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of matching posts
 */
const searchPosts = async (searchTerm, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT p.id, p.content, p.media_url, p.comments_enabled, p.created_at, p.updated_at,
            u.id as user_id, u.username, u.full_name, u.bio, u.profile_image_url,
            COALESCE(l.like_count, 0) as like_count,
            COALESCE(c.comment_count, 0) as comment_count
     FROM posts p
     JOIN users u ON p.user_id = u.id
     LEFT JOIN (
       SELECT post_id, COUNT(*) as like_count
       FROM likes
       GROUP BY post_id
     ) l ON p.id = l.post_id
     LEFT JOIN (
       SELECT post_id, COUNT(*) as comment_count
       FROM comments
       WHERE is_deleted = false
       GROUP BY post_id
     ) c ON p.id = c.post_id
     WHERE p.is_deleted = false AND u.is_deleted = false 
           AND p.content ILIKE $1
     ORDER BY p.created_at DESC
     LIMIT $2 OFFSET $3`,
    [`%${searchTerm}%`, limit, offset]
  );

  return result.rows;
};

export {
  createPost,
  getPostById,
  getPostsByUserId,
  updatePost,
  deletePost,
  getAllPosts,
  getFeedPosts,
  searchPosts,
};
