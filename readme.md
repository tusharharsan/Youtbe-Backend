# YouTube Backend Clone

A complete backend implementation for a YouTube-like video platform built with Node.js, Express, and MongoDB.

## Features

- **User Authentication & Authorization**
  - JWT-based access and refresh tokens
  - Secure password hashing with bcrypt
  - Cookie-based session management

- **User Management**
  - User registration with profile and cover images
  - Login/logout functionality
  - Profile image upload to Cloudinary

- **File Upload**
  - Multer middleware for handling multipart/form-data
  - Cloudinary integration for image storage
  - Avatar and cover image support

- **Database**
  - MongoDB with Mongoose ODM
  - User, Video, and Subscription models
  - Aggregate pagination support

## Tech Stack

- **Runtime:** Node.js (v22.21.0)
- **Framework:** Express.js v5.1.0
- **Database:** MongoDB with Mongoose v8.19.3
- **Authentication:** JSON Web Tokens (JWT)
- **File Upload:** Multer v2.0.2
- **Cloud Storage:** Cloudinary v2.8.0
- **Password Hashing:** bcrypt v6.0.0
- **Environment Variables:** dotenv v17.2.3
- **CORS:** cors v2.8.5

## Project Structure

```
src/
├── app.js                      # Express app configuration
├── index.js                    # Server entry point
├── constants.js                # Application constants
├── Controllers/
│   └── user.controller.js      # User-related business logic
├── db/
│   └── index.js                # MongoDB connection
├── middlewares/
│   ├── Auth.middle.js          # JWT authentication middleware
│   └── Multer.middle.js        # File upload configuration
├── models/
│   ├── user.model.js           # User schema
│   ├── video.model.js          # Video schema
│   └── subscription.model.js   # Subscription schema
├── routes/
│   └── user.routes.js          # User API routes
└── utils/
    ├── ApiError.js             # Custom error class
    ├── ApiResponse.js          # Standardized response format
    ├── asyncHandler.js         # Async error wrapper
    ├── Clouadinary.js          # Cloudinary upload utility
    └── DeleteImageCloudinary.js # Image deletion utility
```

## Environment Variables

Create a `.env` file in the root directory:

```env
PORT=8000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net
CORS_ORIGIN=*

ACCESS_TOKEN_SECRET=your_access_token_secret
ACESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## Installation

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Run in production mode
npm start
```

## API Endpoints

### User Routes (`/api/v1/users`)

- `POST /register` - Register new user with avatar and cover image
- `POST /login` - Login user and receive tokens
- `POST /logout` - Logout user (requires authentication)

## Middleware

- **CORS:** Configured for cross-origin requests
- **Body Parsers:** JSON and URL-encoded form data (16kb limit)
- **Cookie Parser:** Parse cookies from requests
- **Static Files:** Serves files from `public/` directory
- **Multer:** Handles file uploads to `Public/Temp/`

## Security

- Passwords hashed with bcrypt before storage
- JWT tokens for stateless authentication
- HTTP-only cookies for refresh tokens
- Request body size limits to prevent DoS attacks

## Development

This project uses:
- **nodemon** for auto-reloading during development
- **prettier** for code formatting
- ES6 modules (`type: "module"`)

## Author

Tushar Harsan

## License

ISC