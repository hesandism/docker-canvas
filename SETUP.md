# Docker Canvas - Setup Instructions

Follow these steps to get your Docker Canvas application up and running.

## Step 1: Install Dependencies

```powershell
npm install
```

This will install all required packages including:
- Next.js, React, TypeScript
- NextAuth.js for authentication
- Prisma for database management
- Dockerode for Docker management
- React Query, @dnd-kit, TailwindCSS, and more

## Step 2: Setup PostgreSQL Database

You have several options:

### Option A: Local PostgreSQL
1. Install PostgreSQL on your machine
2. Create a database named `docker_canvas`
3. Note your username and password

### Option B: Cloud Database (Recommended for Production)
Use a cloud provider:
- **Supabase**: https://supabase.com (Free tier available)
- **Railway**: https://railway.app
- **Neon**: https://neon.tech
- **ElephantSQL**: https://www.elephantsql.com

## Step 3: Configure Environment Variables

1. Copy `.env.example` to `.env`:
```powershell
Copy-Item .env.example .env
```

2. Edit `.env` and fill in your values:

```env
# Database - Update with your actual database URL
DATABASE_URL="postgresql://username:password@localhost:5432/docker_canvas?schema=public"

# NextAuth URL - Use your domain in production
NEXTAUTH_URL="http://localhost:3000"

# Generate a secret key (see below)
NEXTAUTH_SECRET="your-generated-secret-here"

# Optional: Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

3. Generate `NEXTAUTH_SECRET`:
```powershell
# On Windows with OpenSSL installed:
openssl rand -base64 32

# Or use Node.js:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## Step 4: Setup Google OAuth (Optional but Recommended)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Set up OAuth consent screen
6. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
7. Copy Client ID and Client Secret to your `.env` file

## Step 5: Initialize Database

```powershell
# Generate Prisma Client
npm run prisma:generate

# Push database schema (creates tables)
npm run prisma:push
```

You should see output confirming tables were created.

## Step 6: Verify Docker is Running

Make sure Docker Desktop is running on your machine:

```powershell
docker --version
docker ps
```

Both commands should work without errors.

## Step 7: Start Development Server

```powershell
npm run dev
```

The application should start at `http://localhost:3000`

## Step 8: Create Your First Account

1. Navigate to `http://localhost:3000`
2. You'll be redirected to the sign-in page
3. Click "Sign up" to create a new account
4. Fill in your details or use "Continue with Google"

## Step 9: Test the Application

1. Once logged in, you'll see the dashboard with:
   - Left sidebar: Docker images (MySQL, PostgreSQL, Redis, MongoDB, Nginx)
   - Center: 20×20 grid canvas
   
2. Try dragging a Docker image to the grid:
   - Click and hold on a Docker image card
   - Drag it to any cell on the grid
   - Release to create the container
   
3. Wait for the container to be created and started

4. Click on the container in the grid to:
   - View its status
   - Start/Stop the container
   - View logs
   - Delete the container

## Troubleshooting

### "Cannot connect to database"
- Verify your `DATABASE_URL` is correct
- Make sure PostgreSQL is running
- Check network connectivity to your database

### "Docker connection error"
- Ensure Docker Desktop is running
- On Windows: Check that Docker is in Windows container mode or Linux container mode
- Try restarting Docker Desktop

### "Module not found" errors
- Delete `node_modules` folder and `package-lock.json`
- Run `npm install` again
- Run `npm run prisma:generate`

### Authentication not working
- Verify `NEXTAUTH_SECRET` is set in `.env`
- Check `NEXTAUTH_URL` matches your current URL
- Clear browser cookies and try again

### Port 3000 already in use
```powershell
# Kill process on port 3000
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process -Force

# Or use a different port
$env:PORT=3001; npm run dev
```

## Production Deployment Checklist

- [ ] Set up production PostgreSQL database
- [ ] Configure all environment variables in hosting platform
- [ ] Set `NEXTAUTH_URL` to your production domain
- [ ] Generate new `NEXTAUTH_SECRET` for production
- [ ] Set up Google OAuth with production callback URL
- [ ] Ensure Docker is accessible on production server
- [ ] Run `npm run build` to verify build succeeds
- [ ] Test all features in production environment

## Next Steps

- Customize Docker images in `lib/constants.ts`
- Modify grid size in `components/Grid.tsx` (currently 20×20)
- Add more container configuration options
- Implement container networking
- Add volume mounting support
- Implement container stats and monitoring

## Need Help?

- Check the main [README.md](README.md) for more details
- Review the [Prisma documentation](https://www.prisma.io/docs)
- Check [NextAuth.js documentation](https://next-auth.js.org)
- Review [Next.js documentation](https://nextjs.org/docs)

Happy container management! 🐳
