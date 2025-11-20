import {
	followUser,
	unfollowUser,
	getFollowing,
	getFollowers,
	getFollowCounts as getFollowCountsFromModel,
	isFollowing,
} from "../models/follow.js";
import { 
	getUserById, 
	getUserProfile as getUserProfileWithCounts,
	updateUserProfile,
	findUsersByName,
	isEmailTaken,
} from "../models/user.js";
import logger from "../utils/logger.js";

/**
 * Follow a user
 */
const follow = async (req, res) => {
	try {
		const { user_id } = req.params;
		const follower_id = req.user.id;
		const following_id = parseInt(user_id);

		// Prevent following yourself
		if (follower_id === following_id) {
			return res.status(400).json({ 
				error: "You cannot follow yourself",
				message: "Users cannot follow their own account"
			});
		}

		// Check if target user exists
		const targetUser = await getUserById(following_id);
		if (!targetUser) {
			return res.status(404).json({ 
				error: "User not found",
				message: "The user you are trying to follow does not exist"
			});
		}

		// Check if already following
		const alreadyFollowing = await isFollowing(follower_id, following_id);
		if (alreadyFollowing) {
			return res.status(400).json({ 
				error: "You are already following this user",
				message: "Cannot follow a user you are already following"
			});
		}

		// Follow the user
		const followRelation = await followUser(follower_id, following_id);

		logger.verbose(`User ${follower_id} followed user ${following_id}`);

		res.status(201).json({
			message: "User followed successfully",
			follow: followRelation,
		});
	} catch (error) {
		logger.critical("Follow user error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Unfollow a user
 */
const unfollow = async (req, res) => {
	try {
		const { user_id } = req.params;
		const follower_id = req.user.id;
		const following_id = parseInt(user_id);

		// Check if target user exists
		const targetUser = await getUserById(following_id);
		if (!targetUser) {
			return res.status(404).json({ error: "User not found" });
		}

		// Check if currently following
		const currentlyFollowing = await isFollowing(follower_id, following_id);
		if (!currentlyFollowing) {
			return res.status(400).json({ error: "You are not following this user" });
		}

		// Unfollow the user
		await unfollowUser(follower_id, following_id);

		logger.verbose(`User ${follower_id} unfollowed user ${following_id}`);

		res.json({ message: "User unfollowed successfully" });
	} catch (error) {
		logger.critical("Unfollow user error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get users that the current user is following
 */
const getMyFollowing = async (req, res) => {
	try {
		const user_id = req.user.id;
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 20;
		const offset = (page - 1) * limit;

		const following = await getFollowing(user_id, limit, offset);

		res.json({
			following,
			pagination: {
				page,
				limit,
				hasMore: following.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Get my following error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get users that follow the current user
 */
const getMyFollowers = async (req, res) => {
	try {
		const user_id = req.user.id;
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 20;
		const offset = (page - 1) * limit;

		const followers = await getFollowers(user_id, limit, offset);

		res.json({
			followers,
			pagination: {
				page,
				limit,
				hasMore: followers.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Get my followers error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get followers for a specific user
 */
const getUserFollowers = async (req, res) => {
	try {
		const { user_id } = req.params;
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 20;
		const offset = (page - 1) * limit;

		// Check if user exists
		const user = await getUserById(parseInt(user_id));
		if (!user) {
			return res.status(404).json({ error: "User not found" });
		}

		const followers = await getFollowers(parseInt(user_id), limit, offset);

		res.json({
			followers,
			pagination: {
				page,
				limit,
				hasMore: followers.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Get user followers error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get users that a specific user is following
 */
const getUserFollowing = async (req, res) => {
	try {
		const { user_id } = req.params;
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 20;
		const offset = (page - 1) * limit;

		// Check if user exists
		const user = await getUserById(parseInt(user_id));
		if (!user) {
			return res.status(404).json({ error: "User not found" });
		}

		const following = await getFollowing(parseInt(user_id), limit, offset);

		res.json({
			following,
			pagination: {
				page,
				limit,
				hasMore: following.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Get user following error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get follow counts for a user
 */
const getFollowCounts = async (req, res) => {
	try {
		const { user_id } = req.params;

		// Check if user exists
		const user = await getUserById(parseInt(user_id));
		if (!user) {
			return res.status(404).json({ error: "User not found" });
		}

		const counts = await getFollowCountsFromModel(parseInt(user_id));

		res.json(counts);
	} catch (error) {
		logger.critical("Get follow counts error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get user profile with follow status
 */
const getUserProfile = async (req, res) => {
	try {
		const { user_id } = req.params;
		const current_user_id = req.user ? req.user.id : null;

		const user = await getUserProfileWithCounts(parseInt(user_id));
		if (!user) {
			return res.status(404).json({ error: "User not found" });
		}

		// Check if current user is following this user (if authenticated)
		let isFollowingUser = false;
		if (current_user_id && current_user_id !== parseInt(user_id)) {
			isFollowingUser = await isFollowing(current_user_id, parseInt(user_id));
		}

		res.json({
			user,
			isFollowing: isFollowingUser,
		});
	} catch (error) {
		logger.critical("Get user profile error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Update user profile
 */
const updateProfile = async (req, res) => {
	try {
		const user_id = req.user.id;
		const { full_name, email, bio, profile_image_url } = req.body;
		
		// Check if email is already taken by another user
		if (email && await isEmailTaken(email, user_id)) {
			return res.status(400).json({ 
				error: "Email is already taken",
				message: "This email address is already associated with another account"
			});
		}

		const updatedUser = await updateUserProfile(user_id, { full_name, email, bio, profile_image_url });

		if (!updatedUser) {
			return res.status(404).json({ 
				error: "User not found",
				message: "User account not found"
			});
		}

		logger.verbose(`User ${user_id} updated their profile`);

		res.json({
			message: "Profile updated successfully",
			user: updatedUser,
		});
	} catch (error) {
		logger.critical("Update profile error:", error);
		res.status(500).json({ 
			error: "Internal Server Error",
			message: "An unexpected error occurred while updating the profile"
		});
	}
};

/**
 * Search users by name
 */
const searchUsers = async (req, res) => {
	try {
		const { q: searchTerm } = req.query;
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 20;
		const offset = (page - 1) * limit;

		if (!searchTerm || searchTerm.trim().length === 0) {
			return res.status(400).json({ error: "Search term is required" });
		}

		const users = await findUsersByName(searchTerm.trim(), limit, offset);

		res.json({
			users,
			pagination: {
				page,
				limit,
				hasMore: users.length === limit,
			},
			searchTerm,
		});
	} catch (error) {
		logger.critical("Search users error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get current user's profile
 */
const getMyProfile = async (req, res) => {
	try {
		const user_id = req.user.id;

		const user = await getUserProfileWithCounts(user_id);

		if (!user) {
			return res.status(404).json({ error: "User not found" });
		}

		res.json({ user });
	} catch (error) {
		logger.critical("Get my profile error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

export {
	follow,
	unfollow,
	getMyFollowing,
	getMyFollowers,
	getUserFollowers,
	getUserFollowing,
	getFollowCounts,
	getUserProfile,
	updateProfile,
	searchUsers,
	getMyProfile,
};
