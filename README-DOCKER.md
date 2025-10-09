# 🐳 Docker Setup Guide - dev-ops API

This guide covers how to run the dev-ops authentication API using Docker with two distinct environments:
- **Development**: Uses Neon Local for local database development
- **Production**: Uses Neon Cloud for production deployments

## 📋 Prerequisites

- Docker & Docker Compose installed
- Neon account and project setup at [https://console.neon.tech](https://console.neon.tech)
- Basic understanding of environment variables

## 🚀 Quick Start

### For Development (Recommended for Local Development)
```bash
# 1. Set up your environment
cp .env.development .env
# Edit .env with your Neon credentials

# 2. Start development environment with Neon Local
npm run docker:dev:build

# 3. Your API is now running at http://localhost:5000
curl http://localhost:5000/health
```

### For Production
```bash
# 1. Configure production environment
cp .env.production .env
# Edit .env with your production Neon Cloud URL

# 2. Start production environment
npm run docker:prod:build
```

## 🏗️ Architecture Overview

### Development Environment
```
┌─────────────────┐    ┌─────────────────┐
│   Your App      │    │   Neon Local    │
│  (Port 5000)    │◄──►│  (Port 5432)    │
│                 │    │                 │
│ - Hot reload    │    │ - Local Postgres│
│ - Debug enabled │    │ - Branch mgmt   │
│ - Dev logs      │    │ - Ephemeral DB  │
└─────────────────┘    └─────────────────┘
         │
         ▼
┌─────────────────┐
│ Drizzle Studio  │
│  (Port 4983)    │
│                 │
│ - DB GUI        │
│ - Query builder │
└─────────────────┘
```

### Production Environment
```
┌─────────────────┐    ┌─────────────────┐
│   Your App      │    │   Neon Cloud    │
│  (Port 5000)    │◄──►│                 │
│                 │    │ - Serverless DB │
│ - Optimized     │    │ - Auto-scaling  │
│ - Health checks │    │ - Global CDN    │
│ - Security      │    │ - Backups       │
└─────────────────┘    └─────────────────┘
```

## 🛠️ Development Setup (Detailed)

### Step 1: Neon Console Setup

1. **Create a Neon Project**:
   - Go to [https://console.neon.tech](https://console.neon.tech)
   - Create a new project
   - Note your `Project ID`

2. **Get Authentication Token**:
   - Go to Account Settings → API Keys
   - Create a new API key
   - Copy the token

3. **Configure Environment**:
   ```bash
   cp .env.development .env
   ```
   
   Edit `.env`:
   ```bash
   # Your Neon credentials
   NEON_AUTH_TOKEN=your_actual_neon_auth_token
   NEON_PROJECT_ID=your_actual_project_id
   
   # JWT Secret (change this!)
   JWT_SECRET=your_secure_jwt_secret_here
   ```

### Step 2: Start Development Environment

```bash
# Build and start all services
npm run docker:dev:build

# Or start without rebuilding
npm run docker:dev
```

This will start:
- **App**: Your API at `http://localhost:5000`
- **Neon Local**: PostgreSQL proxy at `localhost:5432`
- **Logs**: Real-time logs from all services

### Step 3: Database Setup

```bash
# Generate initial migration
npm run db:generate

# Apply migrations to Neon Local
npm run db:migrate

# Open Drizzle Studio (optional)
npm run docker:dev:studio
```

### Step 4: Test Your Setup

```bash
# Test health endpoint
curl http://localhost:5000/health

# Test user registration
curl -X POST http://localhost:5000/api/auth/sign-up \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "user"
  }'
```

## 🏭 Production Setup (Detailed)

### Step 1: Neon Cloud Database

1. **Get Production URL**:
   - In Neon Console, go to your project
   - Navigate to "Connection Details"
   - Copy the connection string (looks like: `postgres://user:pass@ep-xxx.neon.tech/dbname`)

2. **Configure Production Environment**:
   ```bash
   cp .env.production .env
   ```
   
   Edit `.env`:
   ```bash
   # Neon Cloud Database URL
   DATABASE_URL=postgres://your_user:your_password@ep-xxx-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
   
   # Strong JWT Secret for production
   JWT_SECRET=your_super_secure_production_jwt_secret_min_32_chars
   ```

### Step 2: Deploy Production

```bash
# Build and start production environment
npm run docker:prod:build

# Or with additional services (nginx, logging)
docker-compose -f docker-compose.prod.yml --profile nginx --profile logging up --build
```

### Step 3: Production Health Checks

```bash
# Monitor logs
npm run docker:prod:logs

# Check health
curl http://localhost:5000/health

# View container status
docker ps
```

## 📝 Available npm Scripts

### Docker Management
```bash
# Development
npm run docker:dev           # Start dev environment
npm run docker:dev:build     # Build & start dev environment  
npm run docker:dev:down      # Stop dev environment
npm run docker:dev:logs      # View dev logs
npm run docker:dev:studio    # Start Drizzle Studio

# Production
npm run docker:prod          # Start prod environment
npm run docker:prod:build    # Build & start prod environment
npm run docker:prod:down     # Stop prod environment
npm run docker:prod:logs     # View prod logs

# Build only
npm run docker:build         # Build main image
npm run docker:build:dev     # Build dev image
npm run docker:build:prod    # Build prod image

# Cleanup
npm run docker:clean         # Clean unused Docker resources
npm run docker:reset         # Reset dev environment completely
```

## 🐛 Troubleshooting

### Common Issues

**1. "Cannot connect to Neon Local"**
```bash
# Check if Neon Local is running
docker ps | grep neon-local

# Check logs
docker logs dev-ops-neon-local

# Restart the service
npm run docker:dev:down
npm run docker:dev:build
```

**2. "Database migration failed"**
```bash
# Check database connection
docker exec -it dev-ops-neon-local pg_isready

# Run migrations manually
docker exec -it dev-ops-app-dev npm run db:migrate
```

**3. "Port already in use"**
```bash
# Find what's using the port
sudo lsof -i :5000

# Stop conflicting services
npm run docker:dev:down
```

**4. "Environment variables not loading"**
```bash
# Check if .env exists
ls -la .env*

# Verify environment in container
docker exec -it dev-ops-app-dev printenv | grep DATABASE_URL
```

### Debug Mode

Enable debug logging:
```bash
# Edit .env
LOG_LEVEL=debug

# Restart services
npm run docker:dev:down
npm run docker:dev:build
```

Access container shell:
```bash
# Development container
docker exec -it dev-ops-app-dev sh

# Database container
docker exec -it dev-ops-neon-local psql -U postgres -d devops_dev
```

## 🔒 Security Considerations

### Development
- Default credentials are used for convenience
- Debug ports are exposed for development
- Logs include sensitive information for debugging

### Production
- Use strong, unique JWT secrets
- Environment variables should be injected securely (not in files)
- Consider using Docker secrets or external secret management
- Enable HTTPS in production (nginx configuration provided)
- Regularly update base images

## 📚 Additional Resources

- [Neon Local Documentation](https://neon.com/docs/local/neon-local)
- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Node.js Docker Best Practices](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)

## 🆘 Getting Help

If you encounter issues:

1. Check the logs: `npm run docker:dev:logs`
2. Verify environment variables are set correctly
3. Ensure Neon credentials are valid
4. Check Docker and Docker Compose versions
5. Review the troubleshooting section above

**Environment Information:**
- Development uses `docker-compose.dev.yml` with Neon Local
- Production uses `docker-compose.prod.yml` with Neon Cloud
- Both environments use the same application code with different configurations

Happy dockerizing! 🐳