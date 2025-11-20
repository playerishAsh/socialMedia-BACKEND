# Social Media Backend

A Node.js backend API for a social media platform with user authentication, content creation, and social features.

## Features

### User Management
- User registration and authentication
- Complete user profiles with bio and profile images
- User search functionality
- Follow/unfollow system

### Content Creation
- Create, update, and delete posts
- Support for media attachments
- Comment system on posts
- Like/unlike functionality

### Social Features
- Personalized feed from followed users
- User follower/following lists
- Content search and discovery
- Activity tracking

### Technical Features
- JWT-based authentication
- PostgreSQL database with connection pooling
- Input validation and security
- RESTful API design
- Comprehensive error handling

## Setup Instructions

1. Install dependencies:

    ```bash
    npm install
    ```

2. Create a `.env` file in the root directory with the following variables:

    ```
    PORT=3000
    DB_HOST=localhost
    DB_PORT=5432
    DB_NAME=social_media_db
    DB_USER=your_db_user
    DB_PASSWORD=your_db_password
    JWT_SECRET=your_jwt_secret_key
    ```

3. Set up PostgreSQL database and run the setup script:
    ```bash
    npm run setup:db
    ```

## How to Run

### Development mode with auto-reload:

```bash
npm run dev
```

### Production mode:

```bash
npm start
```

## Available npm Scripts

-   `npm start` - Start the application in production mode
-   `npm run dev` - Start the application in development mode with nodemon
-   `npm run start:verbose` - Start with verbose logging
-   `npm run start:critical` - Start with critical-only logging
-   `npm run setup:db` - Set up database tables

## API Documentation

- **API Collection**: Import `docs/api-collection.json` into Postman for ready-to-use requests
- **Development Guide**: See `docs/development-guide.md` for detailed setup and API field documentation
- **API Base URL**: `http://localhost:3000/api`

### User Fields
The API supports comprehensive user profiles:
- **Required**: username, email, password, full_name
- **Optional**: bio (up to 500 chars), profile_image_url
- All user-related endpoints return complete profile information including bio and profile images

### Quick Test
1. Register a user with `POST /api/auth/register`
2. Use the returned JWT token in Authorization header: `Bearer <token>`
3. Test profile updates with `PUT /api/users/me`
4. Explore social features like following users and creating posts
