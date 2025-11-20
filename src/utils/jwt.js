import jwt from "jsonwebtoken";
import logger from "./logger.js";

/**
 * Generate JWT token for user authentication
 * @param {Object} payload - User data to encode in token
 * @returns {string} JWT token
 */
export const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "24h" });
};

/**
 * Verify JWT token
 * @param {string} authHeader - Authorization header with Bearer token
 * @returns {Object} Decoded token payload
 */
export const verifyToken = (authHeader) => {
  try {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error("Invalid authorization header format");
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    logger.critical("Token verification failed:", error.message);
    throw new Error("Invalid token");
  }
};
