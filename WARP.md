# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## 🚀 Getting Started

Welcome to the dev-ops API! This is a modern Node.js authentication service built with Express.js. Let's get you up and running quickly.

### Essential Commands

**Development Workflow**
```bash
# Start development server with hot reload (your main command!)
npm run dev

# Start production server
npm start

# Docker environments (if available)
npm run dev:docker    # Development with Docker
npm run prod:docker   # Production with Docker
```

**Database Management**
```bash
# Generate new migrations after model changes
npm run db:generate

# Apply migrations to your database
npm run db:migrate

# Open the beautiful Drizzle Studio GUI
npm run db:studio
```

**Code Quality & Testing**
```bash
# Lint your code (catch those style issues!)
npm run lint
npm run lint:fix      # Auto-fix what can be fixed

# Format with Prettier (make it look nice)
npm run format
npm run format:check  # Just check, don't change

# Run tests
npm test
npx jest path/to/test-file.js  # Test specific file
npx jest --watch               # Watch mode for TDD
```

## 🏗️ Architecture Deep Dive

This is a modern Node.js authentication API that's built to scale. Think of it as a well-organized restaurant kitchen - everything has its place and purpose!

### 🛠️ Our Tech Stack

**Core Foundation**
- **Runtime**: Node.js with ES modules (modern JavaScript!)
- **Framework**: Express.js 5.x (the reliable workhorse)
- **Database**: PostgreSQL via Neon serverless (fast & scalable)
- **ORM**: Drizzle ORM (type-safe database operations)

**Security & Validation**
- **Authentication**: JWT tokens + bcrypt password hashing
- **Validation**: Zod schemas (catch bad data early!)
- **Security**: Helmet, CORS, Arcjet rate limiting

**Developer Experience**
- **Logging**: Winston (file + console logging)
- **Code Quality**: ESLint + Prettier
- **Testing**: Jest framework

### 📁 Project Structure

```
src/
├── 🔧 config/          # Database & logger setup
├── 🎮 controllers/     # HTTP request handlers
├── 🗃️  models/          # Database schemas (Drizzle)
├── 🛣️  routes/          # API endpoint definitions
├── ⚙️  services/        # Business logic layer
├── 🔧 utils/           # Helper functions (JWT, cookies, etc.)
├── ✅ validations/     # Zod validation schemas
├── 📱 app.js           # Express app setup
├── 🚀 server.js        # Server startup
└── 🏠 index.js         # Application entry point
```

### 🔄 Request Flow Architecture

Here's how a typical request flows through our system:

```
📱 Client Request
      ⬇️
🛣️  Route (/api/auth/sign-up)
      ⬇️
🎮 Controller (signup function)
      ├── ✅ Validates input with Zod
      ├── 📝 Logs the attempt
      └── ⬇️
⚙️  Service (createUser)
      ├── 🔒 Hashes password with bcrypt
      ├── 🗃️ Checks for existing user
      ├── 💾 Saves to database
      └── ⬇️
🍪 Response + JWT Cookie
```

### 🗂️ Clean Import System

We use Node.js import maps for super clean imports (no more `../../../` hell!):

```javascript
// Instead of: import logger from '../../../config/logger.js'
// We write:   import logger from '#config/logger.js'

#src/*         → ./src/*
#config/*      → ./src/config/*
#controllers/* → ./src/controllers/*
#models/*      → ./src/models/*
#routes/*      → ./src/routes/*
#services/*    → ./src/services/*
#utils/*       → ./src/utils/*
#validations/* → ./src/validations/*
```

### 🔐 Authentication Architecture

```
📝 User Signs Up/In
      ⬇️
🔒 Password → bcrypt (10 rounds) → Hash stored in DB
      ⬇️
🎫 JWT Token created with:
   • User ID
   • Email 
   • Role (user/admin)
   • 1-day expiration
      ⬇️
🍪 Token stored in HTTP-only cookie
   • Secure in production
   • SameSite: strict
   • 15-minute maxAge
```

### 🗄️ Database Strategy

**Connection**: PostgreSQL via Neon serverless (auto-scaling magic!)
**ORM**: Drizzle for type-safe operations
**Migrations**: Stored in `/drizzle` directory

**User Model**:
```javascript
users {
  id: serial (primary key)
  name: varchar(255)
  email: varchar(255) unique
  password: varchar(255) hashed
  role: varchar(255) default 'user'
  created_at: timestamp
  updated_at: timestamp
}
```

### 📊 Logging Philosophy

```
📝 Winston Logger
├── 📄 logs/error.log     (errors only)
├── 📄 logs/combine.log   (everything)
└── 🖥️  console          (development only)

📊 Morgan HTTP Logging → Winston → Files
```

## ⚙️ Environment Setup

Copy `.env.example` to `.env` and fill in your values:

```bash
PORT=5000                    # Server port (default: 5000)
NODE_ENV=development         # Environment (development/production)
LOG_LEVEL=info              # Logging level (error/warn/info/debug)
DATABASE_URL=               # Your PostgreSQL connection string
JWT_SECRET=                 # Strong secret for JWT signing
```

## 🎨 Code Style Guidelines

We keep things consistent and beautiful:

- **Spacing**: 2-space indentation (clean and readable)
- **Quotes**: Single quotes for strings (`'hello'` not `"hello"`)
- **Semicolons**: Always required (no ASI confusion!)
- **Line endings**: Unix style (LF)
- **Modern JS**: Arrow functions, const/let, object shorthand
- **Variables**: Unused ones can start with `_` to avoid linting errors

## 🌐 API Endpoints & Examples

### Current Endpoints

```
🏠 GET /                    # Status check
❤️ GET /health             # Health endpoint

# Authentication Endpoints
📝 POST /api/auth/sign-up   # User registration (✅ working)
🔐 POST /api/auth/sign-in   # User login (✅ working)
🚪 POST /api/auth/sign-out  # User logout (✅ working)

# User CRUD Endpoints
👥 GET /api/users           # Get all users (admin only)
👤 GET /api/users/:id       # Get user by ID (self or admin)
✏️ PUT /api/users/:id       # Update user (self or admin)
🗑️ DELETE /api/users/:id    # Delete user (admin only)
```

### 📝 Sign-Up Example

**Request:**
```bash
curl -X POST http://localhost:5000/api/auth/sign-up \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securePassword123",
    "role": "user"
  }'
```

**Success Response (201):**
```json
{
  "message": "User registered",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

**Error Response (400):**
```json
{
  "error": "Validation failed",
  "details": "Email must be a valid email address"
}
```

**Conflict Response (409):**
```json
{
  "error": "Email already exist"
}
```

### 👥 User CRUD Examples

#### Get All Users (Admin Only)
**Request:**
```bash
curl -X GET http://localhost:5000/api/users \
  -H "Cookie: token=your_jwt_token_here"
```

**Success Response (200):**
```json
{
  "message": "Successfully retrieved users",
  "users": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}
```

#### Get User by ID
**Request:**
```bash
curl -X GET http://localhost:5000/api/users/1 \
  -H "Cookie: token=your_jwt_token_here"
```

**Success Response (200):**
```json
{
  "message": "User retrieved successfully",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Update User
**Request:**
```bash
curl -X PUT http://localhost:5000/api/users/1 \
  -H "Content-Type: application/json" \
  -H "Cookie: token=your_jwt_token_here" \
  -d '{
    "name": "John Smith",
    "email": "john.smith@example.com"
  }'
```

**Success Response (200):**
```json
{
  "message": "User updated successfully",
  "user": {
    "id": 1,
    "name": "John Smith",
    "email": "john.smith@example.com",
    "role": "user",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-02T00:00:00.000Z"
  }
}
```

#### Delete User (Admin Only)
**Request:**
```bash
curl -X DELETE http://localhost:5000/api/users/1 \
  -H "Cookie: token=your_admin_jwt_token_here"
```

**Success Response (200):**
```json
{
  "message": "User deleted successfully",
  "user": {
    "id": 1,
    "name": "John Smith",
    "email": "john.smith@example.com",
    "role": "user"
  }
}
```

## 🔧 Development Notes & Tips

### 🚧 Current Implementation Status

**✅ Fully Working:**
- User registration with validation
- User authentication (sign-in/sign-out)
- Password hashing and storage
- JWT token generation and verification
- HTTP-only cookie setting
- Input validation with Zod
- Winston logging
- Full User CRUD operations
- Role-based authorization
- Authentication middleware

**🐛 Fixed Issues:**
- ✅ JWT verify method bug fixed
- ✅ Sign-in/sign-out routes now properly connected
- ✅ Authentication middleware implemented

### 💾 Database Workflow

```bash
# 1. Make changes to models in src/models/
# 2. Generate migration
npm run db:generate

# 3. Review the generated SQL in /drizzle
# 4. Apply migration
npm run db:migrate

# 5. Check your changes
npm run db:studio  # Opens browser GUI!
```

### 🔒 Security Checklist

- ✅ Passwords are bcrypt hashed (10 rounds)
- ✅ JWT tokens in HTTP-only cookies
- ✅ Input validation with Zod schemas
- ✅ Security headers via Helmet
- ✅ CORS protection enabled
- ⚠️ JWT secret should be strong in production
- ⚠️ Cookie secure flag only in production

### 📊 Monitoring & Debugging

**Log Files:**
- `logs/error.log` - Error-level messages only
- `logs/combine.log` - All log levels
- Console output in development mode

**Debugging Tips:**
```bash
# Watch logs in development
tail -f logs/combine.log

# Check specific error logs
tail -f logs/error.log

# Test with curl
curl -v http://localhost:5000/health
```

---

**Happy coding! 🚀** Need help? The architecture is designed to be intuitive - each layer has a clear responsibility, and the import aliases make navigation a breeze.
