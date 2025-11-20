import { verifyToken } from "../utils/jwt.js";
import { getUserById } from "../models/user.js";
import logger from "../utils/logger.js";

/**
 * Middleware to authenticate JWT tokens
 */
const authenticateToken = async (req, res, next) => {
	try {
		const authHeader = req.headers["authorization"];

		if (!authHeader) {
			return res.status(401).json({ 
				error: "Unauthorized",
				message: "Access token is required"
			});
		}

		const decoded = verifyToken(authHeader);

		const user = await getUserById(decoded.userId);
		if (!user) {
			return res.status(401).json({ 
				error: "Unauthorized",
				message: "User not found"
			});
		}

		req.user = user;
		next();
	} catch (error) {
		logger.critical("Authentication error:", error.message);
		return res.status(401).json({ 
			error: "Unauthorized",
			message: "Invalid or expired token"
		});
	}
};

/**
 * Middleware to optionally authenticate tokens (for endpoints that work with/without auth)
 */
const optionalAuth = async (req, res, next) => {
	try {
		const authHeader = req.headers["authorization"];

		if (authHeader) {
			const decoded = verifyToken(authHeader);
			const user = await getUserById(decoded.userId);
			if (user) {
				req.user = user;
			}
		}

		next();
	} catch (error) {
		// Ignore auth errors for optional auth
		next();
	}
};

export {
	authenticateToken,
	optionalAuth,
};
