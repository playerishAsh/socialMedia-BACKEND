import { query } from "../utils/database.js";
import bcrypt from "bcryptjs";

/**
 * User model for database operations
 */

/**
 * Create a new user
 * @param {Object} userData - User data
 * @returns {Promise<const getUserByEmail = async (email) => {
  const result = await query(
    "SELECT id, username, email, full_name, bio, profile_image_url, created_at FROM users WHERE email = $1 AND is_deleted = false",
    [email],
  );

  return result.rows[0] || null;
}; Created user
 */
const createUser = async ({ username, email, password, full_name, bio, profile_image_url }) => {
  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await query(
    `INSERT INTO users (username, email, password_hash, full_name, bio, profile_image_url, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, NOW())
     RETURNING id, username, email, full_name, bio, profile_image_url, created_at`,
    [username, email, hashedPassword, full_name, bio || null, profile_image_url || null],
  );

  return result.rows[0];
};

/**
 * Find user by username (includes password hash for authentication)
 * @param {string} username - Username to search for
 * @returns {Promise<Object|null>} User object or null
 */
const getUserByUsername = async (username) => {
  const result = await query(
    "SELECT * FROM users WHERE username = $1 AND is_deleted = false", 
    [username]
  );

  return result.rows[0] || null;
};

/**
 * Find user by ID
 * @param {number} id - User ID
 * @returns {Promise<Object|null>} User object or null
 */
const getUserById = async (id) => {
  const result = await query(
    "SELECT id, username, email, full_name, bio, profile_image_url, created_at FROM users WHERE id = $1 AND is_deleted = false",
    [id],
  );

  return result.rows[0] || null;
};

/**
 * Verify user password
 * @param {string} plainPassword - Plain text password
 * @param {string} hashedPassword - Hashed password from database
 * @returns {Promise<boolean>} Password match result
 */
const verifyPassword = async (plainPassword, hashedPassword) => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};

/**
 * Find users by name (search functionality)
 * @param {string} searchTerm - Search term for username or full name
 * @param {number} limit - Number of users to return
 * @param {number} offset - Number of users to skip
 * @returns {Promise<Array>} Array of matching users
 */
const findUsersByName = async (searchTerm, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT id, username, full_name, bio, profile_image_url, created_at
     FROM users
     WHERE (username ILIKE $1 OR full_name ILIKE $1) AND is_deleted = false
     ORDER BY username ASC
     LIMIT $2 OFFSET $3`,
    [`%${searchTerm}%`, limit, offset]
  );

  return result.rows;
};

/**
 * Get user profile with follower/following counts
 * @param {number} userId - User ID
 * @returns {Promise<Object|null>} User profile with counts or null
 */
const getUserProfile = async (userId) => {
  const userResult = await query(
    `SELECT id, username, email, full_name, bio, profile_image_url, created_at
     FROM users
     WHERE id = $1 AND is_deleted = false`,
    [userId]
  );

  if (userResult.rows.length === 0) {
    return null;
  }

  const user = userResult.rows[0];

  // Get follower count
  const followerCountResult = await query(
    `SELECT COUNT(*) as count
     FROM follows f
     JOIN users u ON f.follower_id = u.id
     WHERE f.following_id = $1 AND u.is_deleted = false`,
    [userId]
  );

  // Get following count
  const followingCountResult = await query(
    `SELECT COUNT(*) as count
     FROM follows f
     JOIN users u ON f.following_id = u.id
     WHERE f.follower_id = $1 AND u.is_deleted = false`,
    [userId]
  );

  // Get post count
  const postCountResult = await query(
    `SELECT COUNT(*) as count
     FROM posts
     WHERE user_id = $1 AND is_deleted = false`,
    [userId]
  );

  return {
    ...user,
    followers_count: parseInt(followerCountResult.rows[0].count),
    following_count: parseInt(followingCountResult.rows[0].count),
    posts_count: parseInt(postCountResult.rows[0].count),
  };
};

/**
 * Update user profile
 * @param {number} userId - User ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object|null>} Updated user profile or null
 */
const updateUserProfile = async (userId, { full_name, email, bio, profile_image_url }) => {
  // Build dynamic query based on provided fields
  const fields = [];
  const values = [];
  let paramCount = 1;

  if (full_name !== undefined) {
    fields.push(`full_name = $${paramCount++}`);
    values.push(full_name);
  }

  if (email !== undefined) {
    fields.push(`email = $${paramCount++}`);
    values.push(email);
  }

  if (bio !== undefined) {
    fields.push(`bio = $${paramCount++}`);
    values.push(bio);
  }

  if (profile_image_url !== undefined) {
    fields.push(`profile_image_url = $${paramCount++}`);
    values.push(profile_image_url);
  }

  if (fields.length === 0) {
    // No fields to update
    return await getUserById(userId);
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(userId);

  const result = await query(
    `UPDATE users
     SET ${fields.join(', ')}
     WHERE id = $${paramCount} AND is_deleted = false
     RETURNING id, username, email, full_name, bio, profile_image_url, created_at, updated_at`,
    values
  );

  return result.rows[0] || null;
};

/**
 * Check if email is already taken by another user
 * @param {string} email - Email to check
 * @param {number} excludeUserId - User ID to exclude from check (for updates)
 * @returns {Promise<boolean>} True if email is taken
 */
const isEmailTaken = async (email, excludeUserId = null) => {
  let query_text = "SELECT 1 FROM users WHERE email = $1 AND is_deleted = false";
  let params = [email];

  if (excludeUserId) {
    query_text += " AND id != $2";
    params.push(excludeUserId);
  }

  const result = await query(query_text, params);
  return result.rows.length > 0;
};

/**
 * Get user by email
 * @param {string} email - Email to search for
 * @returns {Promise<Object|null>} User object or null
 */
const getUserByEmail = async (email) => {
  const result = await query(
    "SELECT id, username, email, full_name, created_at FROM users WHERE email = $1 AND is_deleted = false",
    [email]
  );

  return result.rows[0] || null;
};

export {
	createUser,
	getUserByUsername,
	getUserById,
	getUserByEmail,
	verifyPassword,
	findUsersByName,
	getUserProfile,
	updateUserProfile,
	isEmailTaken,
};
