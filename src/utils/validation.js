import Joi from "joi";

/**
 * Validation schemas for API endpoints
 */

export const userRegistrationSchema = Joi.object({
	username: Joi.string().alphanum().min(3).max(30).required(),
	email: Joi.string().email().required(),
	password: Joi.string().min(6).required(),
	full_name: Joi.string().min(1).max(100).required(),
	bio: Joi.string().max(500).optional().allow(""),
	profile_image_url: Joi.string().uri().optional().allow(""),
});

export const userLoginSchema = Joi.object({
	username: Joi.string().required(),
	password: Joi.string().required(),
});

export const createPostSchema = Joi.object({
	content: Joi.string().min(1).max(1000).required(),
	media_url: Joi.string().uri().optional(),
	comments_enabled: Joi.boolean().default(true),
});

export const updatePostSchema = Joi.object({
	content: Joi.string().min(1).max(1000).optional(),
	media_url: Joi.string().uri().optional().allow(null),
	comments_enabled: Joi.boolean().optional(),
}).min(1); // Require at least one field to update

export const commentSchema = Joi.object({
	post_id: Joi.number().integer().positive().required(),
	content: Joi.string().min(1).max(500).required(),
});

export const likeSchema = Joi.object({
	post_id: Joi.number().integer().positive().required(),
});

export const updateProfileSchema = Joi.object({
	full_name: Joi.string().min(1).max(100).optional(),
	email: Joi.string().email().optional(),
	bio: Joi.string().max(500).optional().allow(""),
	profile_image_url: Joi.string().uri().optional().allow(""),
}).min(1); // Require at least one field to update

/**
 * Middleware to validate request body against schema
 * @param {Joi.Schema} schema - Joi validation schema
 * @returns {Function} Express middleware function
 */
export const validateRequest = (schema) => {
	return (req, res, next) => {
		const { error, value } = schema.validate(req.body);

		if (error) {
			return res.status(400).json({
				error: "Validation failed",
				details: error.details.map((detail) => detail.message),
			});
		}

		req.validatedData = value;
		next();
	};
};
