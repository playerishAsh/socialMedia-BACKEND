# Getting Started with Social Media Backend

## Quick Start Guide

### Prerequisites
- Node.js 16+ installed
- Git

### Step 1: Install Dependencies

```powershell
npm install
```

### Step 2: Setup Environment Variables

1. Copy the example environment file:
```powershell
cp .env.example .env
```

2. The project is already configured to use Neon PostgreSQL cloud database. No additional database setup is required!

### Step 3: Setup Database Schema

```powershell
npm run setup:db
```

This will:
- Create all necessary tables (users, posts, comments, likes, follows)
- Create a test user (username: `testuser`, password: `testpassword`)

### Step 4: Start the Application

**Development mode (with auto-reload):**
```powershell
npm run dev
```

**Production mode:**
```powershell
npm start
```

The server will start on http://localhost:3000

### Step 5: Test the API

You can test the API using the included API collection in `docs/api-collection.json` or use curl:

**Health Check:**
```powershell
curl http://localhost:3000/health
```

**Register a new user:**
```powershell
curl -X POST http://localhost:3000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"newuser\",\"email\":\"user@example.com\",\"password\":\"password123\",\"full_name\":\"New User\"}"
```

**Login:**
```powershell
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"testuser\",\"password\":\"testpassword\"}"
```

**Follow a user (replace TOKEN with JWT from login):**
```powershell
curl -X POST http://localhost:3000/api/users/1/follow ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer TOKEN"
```

**Get user profile with follow status:**
```powershell
curl http://localhost:3000/api/users/1
```

**Create a post (replace TOKEN with JWT from login):**
```powershell
curl -X POST http://localhost:3000/api/posts ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer TOKEN" ^
  -d "{\"content\":\"Hello world! This is my first post.\"}"
```

**Get personalized feed:**
```powershell
curl http://localhost:3000/api/posts/feed ^
  -H "Authorization: Bearer TOKEN"
```

**Search posts:**
```powershell
curl "http://localhost:3000/api/posts/search?q=hello"
```

**Search users:**
```powershell
curl "http://localhost:3000/api/users/search?q=john"
```

**Update profile (replace TOKEN with JWT from login):**
```powershell
curl -X PUT http://localhost:3000/api/users/me ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer TOKEN" ^
  -d "{\"full_name\":\"John Updated Doe\"}"
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile (requires auth)

### Posts
- `POST /api/posts` - Create a post (requires auth)
- `GET /api/posts` - Get all posts (public feed)
- `GET /api/posts/feed` - Get posts from followed users (requires auth)
- `GET /api/posts/search?q=term` - Search posts by content
- `GET /api/posts/my` - Get current user's posts (requires auth)
- `GET /api/posts/:id` - Get specific post
- `PUT /api/posts/:id` - Update post (requires auth)
- `DELETE /api/posts/:id` - Delete post (requires auth)
- `GET /api/posts/user/:user_id` - Get posts by specific user

### Comments
- `POST /api/comments` - Create comment (requires auth)
- `PUT /api/comments/:comment_id` - Update comment (requires auth)
- `DELETE /api/comments/:comment_id` - Delete comment (requires auth)
- `GET /api/comments/post/:post_id` - Get comments for post

### Likes
- `POST /api/likes` - Like a post (requires auth)
- `DELETE /api/likes/:post_id` - Unlike a post (requires auth)
- `GET /api/likes/post/:post_id` - Get likes for post
- `GET /api/likes/user/:user_id` - Get posts liked by user

### Users & Follow System
- `GET /api/users/search?q=name` - Search users by name
- `GET /api/users/me` - Get current user's profile (requires auth)
- `PUT /api/users/me` - Update current user's profile (requires auth)
- `GET /api/users/:user_id` - Get user profile with follow status
- `POST /api/users/:user_id/follow` - Follow a user (requires auth)
- `DELETE /api/users/:user_id/unfollow` - Unfollow a user (requires auth)
- `GET /api/users/me/following` - Get users that current user follows (requires auth)
- `GET /api/users/me/followers` - Get users that follow current user (requires auth)
- `GET /api/users/:user_id/followers` - Get followers for a specific user
- `GET /api/users/:user_id/following` - Get users that a specific user follows
- `GET /api/users/:user_id/follow-counts` - Get follow counts for a user

## Environment Variables

The `.env` file contains:

```
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=social_media_db
DB_USER=social_user
DB_PASSWORD=social_password

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Logging
LOG_LEVEL=verbose
```

## Development Tips

1. **Logs**: Use different log levels:
   - `npm run start:verbose` - Detailed logs
   - `npm run start:critical` - Only critical errors

2. **Database**: If you need to reset the database schema:
   ```powershell
   npm run setup:db
   ```

3. **API Testing**: Import `docs/api-collection.json` into Postman or Insomnia for easy API testing

## Troubleshooting

**Port already in use:**
- Change the PORT in `.env` file
- Or stop the conflicting process

**Database connection issues:**
- Check the DATABASE_URL in `.env` file
- Ensure your internet connection is stable (using cloud database)
- Verify Neon PostgreSQL credentials are correct

**Missing dependencies:**
```powershell
rm -rf node_modules
npm install
```

## Next Steps

1. Test all API endpoints
2. Add frontend application
3. Implement file upload for media
4. Add email verification
5. Implement follow functionality UI
6. Add real-time features with WebSocket
