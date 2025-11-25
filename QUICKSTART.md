# Quick Start Guide - Docker Canvas

Get up and running in 5 minutes!

## Prerequisites Check

- ✅ Node.js 18+ installed
- ✅ Docker Desktop running
- ✅ PostgreSQL database available

## Fast Setup (5 Steps)

### 1️⃣ Install Dependencies
```powershell
npm install
```

### 2️⃣ Create .env File
```powershell
Copy-Item .env.example .env
```

Then edit `.env` and set:
```env
DATABASE_URL="postgresql://user:pass@localhost:5432/docker_canvas?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="run-this-command-in-terminal"
```

Generate secret:
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 3️⃣ Setup Database
```powershell
npm run prisma:generate
npm run prisma:push
```

### 4️⃣ Start App
```powershell
npm run dev
```

### 5️⃣ Open Browser
Navigate to: http://localhost:3000

## First Use

1. **Create Account**: Click "Sign up" and create your account
2. **Drag & Drop**: Drag a Docker image (MySQL, Redis, etc.) to any grid cell
3. **Manage**: Click on any container to start/stop/view logs/delete

## That's It! 🎉

Your production-ready Docker management platform is running!

## Need Help?

- **Full Setup**: See [SETUP.md](SETUP.md)
- **Documentation**: See [README.md](README.md)
- **Architecture**: See [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)

## Common Issues

**"Cannot connect to database"**
```powershell
# Make sure PostgreSQL is running
# Check your DATABASE_URL in .env
```

**"Docker error"**
```powershell
# Make sure Docker Desktop is running
docker ps
```

**"Port 3000 in use"**
```powershell
# Stop other Next.js apps or use different port
$env:PORT=3001; npm run dev
```

## Quick Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run prisma:studio` | Open database GUI |
| `npm run prisma:push` | Update database schema |

---

**Happy Docker managing!** 🐳✨
