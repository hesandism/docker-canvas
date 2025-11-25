# Deployment Guide - Docker Canvas

This guide covers deploying Docker Canvas to various platforms.

## Pre-Deployment Checklist

- [ ] All environment variables configured
- [ ] Production PostgreSQL database ready
- [ ] Docker accessible on production server
- [ ] Google OAuth configured (optional)
- [ ] Production domain/URL ready
- [ ] Build tested locally (`npm run build`)

## Platform-Specific Guides

### 1. Vercel (Recommended for App, but requires separate Docker host)

**⚠️ Note**: Vercel doesn't support Docker. You'll need a separate server for Docker operations.

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

**Environment Variables in Vercel:**
1. Go to your project settings
2. Add all variables from `.env`
3. Set `NEXTAUTH_URL` to your production URL
4. Deploy again

**Limitations**: You need a separate server with Docker for the API routes to work.

### 2. Railway (Recommended - Best for this project)

Railway supports both the app and Docker!

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Add PostgreSQL
railway add --plugin postgresql

# Deploy
railway up
```

**Configuration:**
1. Railway auto-detects PostgreSQL
2. Add remaining env vars in Railway dashboard
3. Railway provides Docker socket access automatically

### 3. DigitalOcean App Platform

```bash
# Create app via dashboard
# Connect GitHub repo
# Configure build settings
```

**Build Command**: `npm run build`
**Run Command**: `npm start`
**Environment**: Add all variables in dashboard

### 4. AWS (EC2 + RDS)

**EC2 Setup:**
```bash
# SSH into EC2 instance
ssh -i your-key.pem ubuntu@your-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# Clone and setup
git clone your-repo.git
cd docker-canvas
npm install
npm run build

# Setup environment
nano .env
# Add all your env variables

# Run with PM2
npm install -g pm2
pm2 start npm --name "docker-canvas" -- start
pm2 save
pm2 startup
```

**RDS Setup:**
1. Create PostgreSQL RDS instance
2. Note the connection URL
3. Update `DATABASE_URL` in your `.env`

### 5. Docker Container Deployment

Create `Dockerfile`:
```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000

CMD ["npm", "start"]
```

Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: docker_canvas
      POSTGRES_PASSWORD: your_password
      POSTGRES_DB: docker_canvas
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://docker_canvas:your_password@postgres:5432/docker_canvas
      NEXTAUTH_URL: http://localhost:3000
      NEXTAUTH_SECRET: your_secret
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
    depends_on:
      - postgres

volumes:
  postgres_data:
```

Deploy:
```bash
docker-compose up -d
```

## Environment Variables for Production

```env
# Database - Use production database URL
DATABASE_URL="postgresql://user:pass@host:5432/dbname?schema=public"

# NextAuth - MUST CHANGE FOR PRODUCTION
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="generate-new-secret-for-production"

# Google OAuth (Update callback URL)
GOOGLE_CLIENT_ID="your-client-id"
GOOGLE_CLIENT_SECRET="your-client-secret"
```

**⚠️ Security Notes:**
- Generate NEW `NEXTAUTH_SECRET` for production
- Never commit `.env` files
- Use environment variable management in your platform
- Update Google OAuth callback URL to production domain

## Post-Deployment Steps

### 1. Run Database Migrations
```bash
# On your production server
npm run prisma:push
```

### 2. Test Authentication
- Sign up with test account
- Sign in with Google OAuth
- Verify session persistence

### 3. Test Docker Operations
- Create a container
- Start/Stop container
- View logs
- Delete container

### 4. Monitor Logs
```bash
# Railway
railway logs

# PM2 on EC2
pm2 logs docker-canvas

# Docker
docker-compose logs -f app
```

## Production Optimizations

### 1. Database Connection Pooling

Update `lib/prisma.ts`:
```typescript
export const prisma = new PrismaClient({
  log: ['error'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
}).$extends({
  query: {
    $allModels: {
      async $allOperations({ operation, model, args, query }) {
        const start = Date.now()
        const result = await query(args)
        const end = Date.now()
        console.log(`${model}.${operation} took ${end - start}ms`)
        return result
      },
    },
  },
})
```

### 2. Add Redis for Session Store (Optional)

Install:
```bash
npm install @auth/redis-adapter ioredis
```

Update `lib/auth.ts`:
```typescript
import RedisAdapter from "@auth/redis-adapter"
import Redis from "ioredis"

const redis = new Redis(process.env.REDIS_URL)

export const authOptions: NextAuthOptions = {
  adapter: RedisAdapter(redis),
  // ... rest of config
}
```

### 3. Enable Caching

Add to `next.config.ts`:
```typescript
const config = {
  compress: true,
  poweredByHeader: false,
  generateEtags: true,
}
```

### 4. Setup CDN

Use Vercel's Edge Network or CloudFlare for static assets.

## Monitoring & Maintenance

### Health Check Endpoint

Create `app/api/health/route.ts`:
```typescript
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`
    return NextResponse.json({ 
      status: "healthy",
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json(
      { status: "unhealthy", error: String(error) },
      { status: 503 }
    )
  }
}
```

### Logging

Consider adding:
- [Sentry](https://sentry.io) for error tracking
- [LogRocket](https://logrocket.com) for user sessions
- [DataDog](https://datadoghq.com) for infrastructure monitoring

## Scaling Considerations

### Horizontal Scaling
- Use load balancer (Nginx, HAProxy)
- Sticky sessions for authentication
- Shared Redis for sessions
- Centralized PostgreSQL

### Database Optimization
- Add indexes on frequently queried fields
- Enable connection pooling
- Consider read replicas for high traffic

### Docker Host Management
- Multiple Docker hosts with load balancing
- Docker Swarm or Kubernetes for orchestration
- Separate network for inter-container communication

## Backup Strategy

### Database Backups
```bash
# Daily automated backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql
```

### Container Metadata Backup
Regularly backup your PostgreSQL database which stores container metadata.

## Troubleshooting Production Issues

**"Cannot connect to Docker"**
- Verify Docker socket is accessible
- Check file permissions on `/var/run/docker.sock`
- Ensure user is in docker group

**"Database connection timeout"**
- Check connection pool settings
- Verify database is accessible
- Check firewall rules

**"Session not persisting"**
- Verify `NEXTAUTH_SECRET` is set
- Check cookie domain settings
- Ensure HTTPS in production

## Cost Estimation

### Small Scale (< 100 users)
- **Railway**: $5-20/month
- **DigitalOcean**: $12/month (Droplet + DB)
- **AWS**: ~$30/month (t3.micro + RDS t3.micro)

### Medium Scale (100-1000 users)
- **Railway**: $20-50/month
- **DigitalOcean**: $40/month
- **AWS**: $100-200/month

---

**Choose the platform that best fits your needs and budget!**

For most users, **Railway** is the easiest option with full Docker support out of the box.
