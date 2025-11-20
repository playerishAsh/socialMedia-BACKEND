# Development Setup Guide

This guide is for developers setting up the social media backend project.

## Prerequisites

-   Node.js (v16 or higher)
-   PostgreSQL (v12 or higher)
-   npm or yarn package manager

## Quick Start

1. **Clone and install dependencies:**

    ```bash
    npm install
    ```

2. **Set up environment variables:**

    ```bash
    cp .env.example .env
    # Edit .env with your database credentials
    # The project is now configured to use Neon PostgreSQL cloud database
    ```

3. **Database is already configured:**

    The project uses Neon PostgreSQL cloud database.
    Connection string is already configured in `.env` file.
    No local PostgreSQL installation required!

4. **Set up database tables:**

    ```bash
    npm run setup:db
    ```

5. **Start the development server:**
    ```bash
    npm run dev
    ```

## API Testing

1. **Register a new user**
2. **Copy the JWT token** from the response
3. **Use the token** in Authorization header: `Bearer <token>`
4. **Import** `docs/api-collection.json` into Postman for ready-to-use requests

## User Fields

The API supports the following user fields:

### Required Fields (Registration)
- `username` - Unique alphanumeric username (3-30 characters)
- `email` - Valid email address
- `password` - Password (minimum 6 characters)
- `full_name` - Display name (1-100 characters)

### Optional Fields (Registration & Profile Updates)
- `bio` - User biography/description (up to 500 characters)
- `profile_image_url` - URL to user's profile image

### Response Fields
All user-related endpoints return user objects with these fields:
- `id` - Unique user ID
- `username` - Username
- `email` - Email address (only in own profile)
- `full_name` - Display name
- `bio` - User biography
- `profile_image_url` - Profile image URL
- `created_at` - Account creation timestamp

### Endpoints Supporting All User Fields
- `POST /api/auth/register` - Registration with optional bio and profile image
- `PUT /api/users/me` - Update profile including bio and profile image
- `GET /api/users/me` - Get own profile with all fields
- `GET /api/users/:id` - Get user profile with public fields
- `GET /api/users/search` - Search users (returns public fields)
- All follow-related endpoints return user profiles with bio and profile image
- All post and comment endpoints include user info with bio and profile image

## Development Commands

-   `npm run dev` - Start with nodemon (auto-reload)
-   `npm run start:verbose` - Start with verbose logging
-   `npm run start:critical` - Start with critical-only logging
-   `npm run setup:db` - Reset and seed database

## Database Access

The project uses PostgreSQL with connection pooling. Database queries are handled through the `src/utils/database.js` utility.

## HTTP Status Codes

The API uses standard HTTP status codes to indicate the success or failure of requests:

### Success Codes
- **200 OK** - Request successful, data returned
- **201 Created** - Resource created successfully (registration, posts, comments, likes, follows)

### Client Error Codes
- **400 Bad Request** - Invalid request data, validation errors, business rule violations
- **401 Unauthorized** - Missing or invalid authentication token
- **403 Forbidden** - Valid token but insufficient permissions or resource restrictions
- **404 Not Found** - Requested resource does not exist
- **409 Conflict** - Resource conflict (username/email already exists)

### Server Error Codes  
- **500 Internal Server Error** - Unexpected server error

## Error Response Format

All error responses follow a consistent format:

### Validation Errors (400)
```json
{
  "error": "Validation failed",
  "details": [
    "\"username\" length must be at least 3 characters long",
    "\"email\" must be a valid email"
  ]
}
```

### Business Logic Errors (400/403/404/409)
```json
{
  "error": "Descriptive error message"
}
```

### Authentication Errors (401/403)
```json
{
  "error": "Access denied. No token provided."
}
```

## Common Error Scenarios

### Authentication
- **401**: Missing Authorization header
- **403**: Invalid/expired JWT token

### User Management  
- **409**: Username or email already exists during registration
- **400**: Email already taken during profile update
- **400**: Cannot follow yourself
- **400**: Already following user / Not following user

### Content Management
- **404**: Post/comment/user not found
- **403**: Comments disabled on post
- **400**: Post already liked / Like not found
- **404**: Unauthorized to delete (not your content)

## Testing Error Scenarios

Use the Postman collection to test various error conditions:
1. Try invalid data to see validation errors
2. Make requests without tokens to see authentication errors
3. Try accessing non-existent resources for 404 responses
4. Attempt duplicate actions (like re-following a user) for business logic errors
