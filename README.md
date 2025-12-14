# Mini Instagram Clone

A full-stack Instagram-like application built with React (Vite) and Express.js, featuring user authentication, posts, likes, comments, and a follow system.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install Server Dependencies**
   ```bash
   cd server
   npm install
   ```

2. **Install Client Dependencies**
   ```bash
   cd ../client
npm install
   ```

### Running the Application

1. **Start the Server**
   ```bash
   cd server
   npm run dev
   ```
   Server runs on `http://localhost:4000`

2. **Start the Client** (in a new terminal)
   ```bash
   cd client
npm run dev
   ```
   Client runs on `http://localhost:5173`

## 📋 Features

### Backend
- ✅ User Authentication (Signup/Login with JWT)
- ✅ Password Hashing (bcrypt)
- ✅ Follow/Unfollow System
- ✅ Post Creation (Image URL + Caption)
- ✅ Like/Unlike Posts
- ✅ Comment on Posts
- ✅ Feed API (Posts from followed users + own posts)

### Frontend
- ✅ Login & Signup Pages
- ✅ Home Feed
- ✅ Create Post Page
- ✅ Profile Page
- ✅ Post Detail Page
- ✅ Protected Routes
- ✅ Modern, Responsive UI

## 🏗️ Project Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (React)                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Pages   │  │   App    │  │  Config  │  │  Styles  │   │
│  └─────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘   │
│        │             │              │              │          │
│        └─────────────┴──────────────┴──────────────┘          │
│                          │                                    │
│                          │ HTTP/Axios                         │
└──────────────────────────┼────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    SERVER (Express.js)                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Authentication Middleware               │  │
│  │              (JWT Token Verification)               │  │
│  └───────────────────────┬──────────────────────────────┘  │
│                          │                                   │
│  ┌───────────────────────▼──────────────────────────────┐  │
│  │                  API Routes                           │  │
│  │  • /api/signup  • /api/login                         │  │
│  │  • /api/feed    • /api/posts                         │  │
│  │  • /api/users   • /api/follow                        │  │
│  └───────────────────────┬──────────────────────────────┘  │
│                          │                                   │
└──────────────────────────┼───────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE (SQLite)                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  users   │  │  posts   │  │  likes   │  │ comments │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
│  ┌──────────┐                                               │
│  │ follows  │                                               │
│  └──────────┘                                               │
└─────────────────────────────────────────────────────────────┘
```

### Frontend Architecture

#### Component Structure
```
client/src/
├── main.jsx              # Application entry point
│   └── Sets up React Router and renders App
│
├── App.jsx               # Root component
│   ├── Header            # Navigation bar
│   ├── ProtectedRoute    # Auth guard wrapper
│   └── Outlet            # Renders child routes
│
├── config.js             # Centralized configuration
│   ├── API_BASE_URL      # Backend API endpoint
│   ├── COLORS            # Design system colors
│   └── LIMITS            # Validation limits
│
├── pages/                # Page components
│   ├── Login.jsx         # User authentication
│   ├── Signup.jsx        # User registration
│   ├── Home.jsx          # Feed page
│   │   └── Post          # Post card component
│   ├── CreatePost.jsx    # Post creation form
│   ├── Profile.jsx        # User profile view
│   └── PostDetail.jsx    # Full post view
│
└── styles.css            # Global styles
```

#### Data Flow
```
User Action → Component → API Call (Axios) → Server → Database
                ↓                                    ↓
            Update State ← Response Data ← JSON Response
                ↓
            Re-render UI
```

#### Authentication Flow
```
1. User submits login/signup form
2. Component sends request to /api/login or /api/signup
3. Server validates credentials and returns JWT token
4. Client stores token in localStorage
5. ProtectedRoute checks token before rendering pages
6. All API requests include token in Authorization header
```

### Backend Architecture

#### Server Structure
```
server/
├── index.js              # Main server file
│   ├── Database Setup    # SQLite initialization
│   ├── Middleware        # CORS, body-parser, auth
│   ├── Routes            # API endpoints
│   └── Server Start      # Express server listening
│
└── mini_instagram.db    # SQLite database file
```

#### API Layer Architecture
```
Request → CORS Middleware → Body Parser → Auth Middleware → Route Handler → Database → Response
```

#### Authentication Middleware
```javascript
1. Extract token from Authorization header
2. Verify JWT token signature
3. Attach user info to request object
4. Pass to route handler or return 401 if invalid
```

### Database Schema

#### Entity Relationship Diagram
```
┌─────────────┐         ┌─────────────┐
│    users    │         │    posts    │
├─────────────┤         ├─────────────┤
│ id (PK)     │◄───────┤ user_id (FK)│
│ username    │         │ id (PK)     │
│ password    │         │ image_url   │
│ name        │         │ caption     │
└─────────────┘         │ created_at  │
       │                └─────────────┘
       │                       │
       │                       │
       │                ┌───────┴───────┐
       │                │               │
       │          ┌─────▼─────┐   ┌─────▼─────┐
       │          │   likes    │   │ comments  │
       │          ├───────────┤   ├───────────┤
       │          │ user_id   │   │ user_id    │
       │          │ post_id   │   │ post_id    │
       │          └───────────┘   │ text       │
       │                           └───────────┘
       │
┌───────▼───────┐
│   follows     │
├───────────────┤
│ follower_id   │ (references users.id)
│ following_id  │ (references users.id)
└───────────────┘
```

#### Tables

**users**
- `id` - Primary key (auto-increment)
- `username` - Unique username
- `password` - Hashed password (bcrypt)
- `name` - Display name (optional)

**posts**
- `id` - Primary key
- `user_id` - Foreign key to users
- `image_url` - URL of the post image
- `caption` - Post caption text
- `created_at` - Timestamp

**likes**
- `user_id` - Foreign key to users
- `post_id` - Foreign key to posts
- Composite primary key (user_id, post_id)

**comments**
- `id` - Primary key
- `user_id` - Foreign key to users
- `post_id` - Foreign key to posts
- `text` - Comment text
- `created_at` - Timestamp

**follows**
- `follower_id` - Foreign key to users (who follows)
- `following_id` - Foreign key to users (who is followed)
- Composite primary key (follower_id, following_id)

### API Architecture

#### Endpoint Categories

**Authentication Endpoints** (Public)
- `POST /api/signup` - User registration
- `POST /api/login` - User authentication

**Post Endpoints** (Protected)
- `GET /api/feed` - Get user's feed
- `POST /api/posts` - Create new post
- `GET /api/posts/:id` - Get post details
- `POST /api/posts/:id/like` - Like a post
- `POST /api/posts/:id/unlike` - Unlike a post
- `POST /api/posts/:id/comment` - Add comment

**User Endpoints** (Protected)
- `GET /api/users/:id/profile` - Get user profile
- `POST /api/follow/:id` - Follow a user
- `POST /api/unfollow/:id` - Unfollow a user

#### Request/Response Flow
```
Client Request
    ↓
[Headers: Authorization: Bearer <token>]
    ↓
Auth Middleware (verifies token)
    ↓
Route Handler (processes request)
    ↓
Database Query (SQLite)
    ↓
Response (JSON)
    ↓
Client receives data
```

### Security Architecture

#### Authentication
- **JWT Tokens**: Stateless authentication
- **Token Storage**: localStorage (client-side)
- **Token Expiry**: 7 days
- **Password Hashing**: bcrypt (10 rounds)

#### Authorization
- **Protected Routes**: Client-side route guards
- **API Protection**: Middleware validates JWT on every request
- **User Context**: User ID extracted from JWT payload

#### Data Validation
- **Input Validation**: Express-validator (server-side)
- **URL Validation**: Client-side URL format checking
- **SQL Injection Prevention**: Parameterized queries
- **XSS Prevention**: React's built-in escaping

### State Management

#### Client-Side State
- **React Hooks**: useState, useEffect for local state
- **Local Storage**: Authentication tokens and user data
- **No Global State**: Component-level state management

#### Server-Side State
- **Database**: SQLite for persistent storage
- **Session**: Stateless (JWT-based)

### Build & Deployment Architecture

#### Development
```
Client (Vite Dev Server) → Hot Module Replacement
Server (Nodemon) → Auto-restart on changes
Database (SQLite) → File-based, no setup needed
```

#### Production Build
```
Client: Vite build → Static files in dist/
Server: Node.js process → Express server
Database: SQLite file → Persistent storage
```

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **React Router DOM 6** - Client-side routing
- **Axios** - HTTP client
- **Vite** - Build tool and dev server

### Backend
- **Express.js** - Web framework
- **SQLite3** - Database driver
- **sqlite** - SQLite wrapper
- **JWT (jsonwebtoken)** - Authentication
- **bcrypt** - Password hashing
- **CORS** - Cross-origin resource sharing

### Database
- **SQLite** - Lightweight, file-based database

## 📁 Project Structure

```
mini-instagram/
├── server/                    # Backend application
│   ├── index.js               # Main server file with all routes
│   ├── package.json           # Server dependencies
│   └── mini_instagram.db      # SQLite database (auto-created)
│
├── client/                    # Frontend application
│   ├── src/
│   │   ├── main.jsx           # React entry point
│   │   ├── App.jsx            # Root component with routing
│   │   ├── config.js          # Configuration constants
│   │   ├── styles.css         # Global styles
│   │   └── pages/             # Page components
│   │       ├── Login.jsx      # Login page
│   │       ├── Signup.jsx    # Signup page
│   │       ├── Home.jsx      # Feed page
│   │       ├── CreatePost.jsx # Create post page
│   │       ├── Profile.jsx   # Profile page
│   │       └── PostDetail.jsx # Post detail page
│   ├── index.html             # HTML template
│   └── package.json           # Client dependencies
│
└── README.md                  # This file
```

## 🔐 Environment Variables

### Server
- `JWT_SECRET` - Secret key for JWT tokens (default: 'supersecretjwt')
- `PORT` - Server port (default: 4000)

## 📝 API Endpoints

All endpoints require authentication (except signup/login) via Bearer token.

### Authentication
- `POST /api/signup` - Create new account
- `POST /api/login` - Login user

### Posts
- `GET /api/feed` - Get feed of posts
- `POST /api/posts` - Create new post
- `GET /api/posts/:id` - Get post details
- `POST /api/posts/:id/like` - Like a post
- `POST /api/posts/:id/unlike` - Unlike a post
- `POST /api/posts/:id/comment` - Add comment

### Users
- `GET /api/users/:id/profile` - Get user profile
- `POST /api/follow/:id` - Follow a user
- `POST /api/unfollow/:id` - Unfollow a user

## 🔄 Data Flow Examples

### Creating a Post
```
1. User fills form in CreatePost.jsx
2. Form submission → handleFormSubmit()
3. Axios POST to /api/posts with image_url and caption
4. Server validates token → Creates post in database
5. Returns post data → Client redirects to home feed
6. Home feed refreshes → Shows new post
```

### Viewing Feed
```
1. User navigates to Home page
2. useEffect triggers → fetchFeed()
3. Axios GET to /api/feed with auth token
4. Server queries: posts from followed users + own posts
5. Enriches with likes and comments count
6. Returns array of posts → Client renders Post components
```

### Following a User
```
1. User clicks Follow button in Profile.jsx
2. handleFollowButtonClick() → Axios POST to /api/follow/:id
3. Server creates follow relationship in follows table
4. Returns success → Client refreshes profile data
5. Profile shows updated follower count
```

## 📄 License

ISC

## 👤 Author

Built as a learning project
