import { query } from "../utils/database.js";

/**
 * Follow model for managing user relationships
 */

/**
 * Follow a user
 * @param {number} follower_id - ID of the user following
 * @param {number} following_id - ID of the user being followed
 * @returns {Promise<Object>} Created follow relationship
 */
const followUser = async (follower_id, following_id) => {
	const result = await query(
		`INSERT INTO follows (follower_id, following_id)
		 VALUES ($1, $2)
		 ON CONFLICT (follower_id, following_id) DO NOTHING
		 RETURNING id, follower_id, following_id, created_at`,
		[follower_id, following_id]
	);
	return result.rows[0];
};

/**
 * Unfollow a user
 * @param {number} follower_id - ID of the user unfollowing
 * @param {number} following_id - ID of the user being unfollowed
 * @returns {Promise<boolean>} Success status
 */
const unfollowUser = async (follower_id, following_id) => {
	const result = await query(
		`DELETE FROM follows
		 WHERE follower_id = $1 AND following_id = $2`,
		[follower_id, following_id]
	);
	return result.rowCount > 0;
};

/**
 * Get users that a user is following
 * @param {number} user_id - User ID
 * @param {number} limit - Number of users to return
 * @param {number} offset - Number of users to skip
 * @returns {Promise<Array>} Following users
 */
const getFollowing = async (user_id, limit = 20, offset = 0) => {
	const result = await query(
		`SELECT u.id, u.username, u.full_name, u.bio, u.profile_image_url, f.created_at as followed_at
		 FROM follows f
		 JOIN users u ON f.following_id = u.id
		 WHERE f.follower_id = $1 AND u.is_deleted = FALSE
		 ORDER BY f.created_at DESC
		 LIMIT $2 OFFSET $3`,
		[user_id, limit, offset]
	);
	return result.rows;
};

/**
 * Get users that follow a user
 * @param {number} user_id - User ID
 * @param {number} limit - Number of users to return
 * @param {number} offset - Number of users to skip
 * @returns {Promise<Array>} Follower users
 */
const getFollowers = async (user_id, limit = 20, offset = 0) => {
	const result = await query(
		`SELECT u.id, u.username, u.full_name, u.bio, u.profile_image_url, f.created_at as followed_at
		 FROM follows f
		 JOIN users u ON f.follower_id = u.id
		 WHERE f.following_id = $1 AND u.is_deleted = FALSE
		 ORDER BY f.created_at DESC
		 LIMIT $2 OFFSET $3`,
		[user_id, limit, offset]
	);
	return result.rows;
};

/**
 * Get follow counts for a user
 * @param {number} user_id - User ID
 * @returns {Promise<Object>} Follow counts
 */
const getFollowCounts = async (user_id) => {
	const followingResult = await query(
		`SELECT COUNT(*) as count
		 FROM follows f
		 JOIN users u ON f.following_id = u.id
		 WHERE f.follower_id = $1 AND u.is_deleted = FALSE`,
		[user_id]
	);

	const followersResult = await query(
		`SELECT COUNT(*) as count
		 FROM follows f
		 JOIN users u ON f.follower_id = u.id
		 WHERE f.following_id = $1 AND u.is_deleted = FALSE`,
		[user_id]
	);

	return {
		following: parseInt(followingResult.rows[0].count),
		followers: parseInt(followersResult.rows[0].count),
	};
};

/**
 * Check if a user is following another user
 * @param {number} follower_id - ID of the potential follower
 * @param {number} following_id - ID of the potential followed user
 * @returns {Promise<boolean>} Follow status
 */
const isFollowing = async (follower_id, following_id) => {
	const result = await query(
		`SELECT 1 FROM follows
		 WHERE follower_id = $1 AND following_id = $2`,
		[follower_id, following_id]
	);
	return result.rows.length > 0;
};

export {
	followUser,
	unfollowUser,
	getFollowing,
	getFollowers,
	getFollowCounts,
	isFollowing,
};
