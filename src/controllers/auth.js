import {
  createUser,
  getUserByUsername,
  verifyPassword,
} from "../models/user.js";
import { generateToken } from "../utils/jwt.js";
import logger from "../utils/logger.js";

/**
 * Register a new user
 */
const register = async (req, res) => {
  try {
    const { username, email, password, full_name, bio, profile_image_url } = req.validatedData;

    // Create user
    const user = await createUser({ username, email, password, full_name, bio, profile_image_url });

    // Generate token
    const token = generateToken({
      userId: user.id,
      username: user.username,
    });

    logger.verbose(`New user registered: ${username}`);

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        bio: user.bio,
        profile_image_url: user.profile_image_url,
        created_at: user.created_at,
      },
      token,
    });
  } catch (error) {
    logger.critical("Registration error:", error);
    
    // Check for unique constraint violations
    if (error.code === '23505') { // PostgreSQL unique violation
      if (error.detail && error.detail.includes('username')) {
        return res.status(409).json({
          error: "User already exists",
          message: "A user with this username already exists"
        });
      }
      if (error.detail && error.detail.includes('email')) {
        return res.status(409).json({
          error: "User already exists", 
          message: "A user with this email already exists"
        });
      }
      return res.status(409).json({
        error: "User already exists",
        message: "A user with this username or email already exists"
      });
    }
    
    res.status(500).json({ 
      error: "Internal Server Error",
      message: "An unexpected error occurred during registration"
    });
  }
};

/**
 * Login user
 */
const login = async (req, res) => {
  try {
    const { username, password } = req.validatedData;

    // Find user
    const user = await getUserByUsername(username);
    if (!user) {
      return res.status(401).json({ 
        error: "Invalid credentials",
        message: "The username or password you entered is incorrect"
      });
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ 
        error: "Invalid credentials",
        message: "The username or password you entered is incorrect"
      });
    }

    // Generate token
    const token = generateToken({
      userId: user.id,
      username: user.username,
    });

    logger.verbose(`User logged in: ${username}`);

    res.json({
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        bio: user.bio,
        profile_image_url: user.profile_image_url,
        created_at: user.created_at,
      },
      token,
    });
  } catch (error) {
    logger.critical("Login error:", error);
    res.status(500).json({ 
      error: "Internal Server Error",
      message: "An unexpected error occurred during login"
    });
  }
};

/**
 * Get current user profile
 */
const getProfile = async (req, res) => {
  try {
    const user = req.user;

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        bio: user.bio,
        profile_image_url: user.profile_image_url,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    logger.critical("Get profile error:", error);
    res.status(500).json({ 
      error: "Internal Server Error",
      message: "An unexpected error occurred while fetching profile"
    });
  }
};

export {
  register,
  login,
  getProfile,
};
