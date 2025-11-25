# Docker Canvas

A production-ready Docker container management platform with a drag-and-drop interface, built with Next.js.

## Features

- 🔐 **Authentication**: Email/Password + Google OAuth using NextAuth.js
- 🎨 **Drag & Drop Interface**: Intuitive 20×20 grid canvas for container placement
- 🐳 **Docker Management**: Create, start, stop, delete containers
- 📊 **Real-time Status**: Live container status monitoring
- 📝 **Container Logs**: View logs directly from the UI
- 💾 **Database Storage**: PostgreSQL with Prisma ORM
- 🎯 **Type-Safe**: Built with TypeScript

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Authentication**: NextAuth.js
- **Database**: PostgreSQL with Prisma
- **State Management**: React Query
- **Drag & Drop**: @dnd-kit
- **Docker**: Dockerode
- **Icons**: Lucide React

## Prerequisites

- Node.js 18+ 
- Docker Desktop (running locally)
- PostgreSQL database

## Getting Started

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd docker-canvas
npm install
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/docker_canvas?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# Google OAuth (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### 3. Database Setup

```bash
# Generate Prisma Client
npm run prisma:generate

# Push schema to database
npm run prisma:push

# (Optional) Open Prisma Studio
npm run prisma:studio
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Docker Setup

### Windows
Docker Desktop should be running. The app connects via named pipe.

### Linux/Mac
Docker daemon should be accessible at `/var/run/docker.sock`.

## Available Docker Images

The platform comes pre-configured with:
- 🗄️ MySQL
- 🐘 PostgreSQL
- ⚡ Redis
- 🍃 MongoDB
- 🌐 Nginx

## Usage

1. **Sign Up/Sign In**: Create an account or sign in with Google
2. **Drag & Drop**: Drag a Docker image from the sidebar to any grid cell
3. **Container Creation**: The container is automatically created and started
4. **Manage Containers**: Click on any container to:
   - View status
   - Start/Stop
   - View logs
   - Delete

## API Routes

All API routes are protected and require authentication:

- `POST /api/container/create` - Create a new container
- `POST /api/container/start` - Start a container
- `POST /api/container/stop` - Stop a container
- `DELETE /api/container/:id` - Delete a container
- `GET /api/container/list` - List all user containers
- `GET /api/container/logs/:id` - Get container logs

## Project Structure

```
docker-canvas/
├── app/
│   ├── api/              # API routes
│   │   ├── auth/         # Auth endpoints
│   │   └── container/    # Container management
│   ├── auth/             # Auth pages
│   ├── dashboard/        # Main dashboard
│   └── layout.tsx        # Root layout
├── components/           # React components
│   ├── ContainerModal.tsx
│   ├── DockerImageCard.tsx
│   ├── Grid.tsx
│   ├── GridCell.tsx
│   ├── Navigation.tsx
│   ├── Providers.tsx
│   └── Sidebar.tsx
├── lib/
│   ├── auth.ts           # NextAuth config
│   ├── constants.ts      # Docker images config
│   ├── docker.ts         # Docker service wrapper
│   └── prisma.ts         # Prisma client
├── prisma/
│   └── schema.prisma     # Database schema
├── types/
│   └── next-auth.d.ts    # TypeScript definitions
└── middleware.ts         # Auth middleware
```

## Database Schema

### User
- id, name, email, password
- One-to-many with Containers

### Container
- id, userId, dockerId, name, image
- status, gridPosition, ports, environment
- Timestamps

### Account & Session
- NextAuth.js managed tables

## Production Deployment

### Environment Variables
Set all required environment variables in your hosting platform.

### Database
Use a production PostgreSQL instance (Railway, Supabase, Neon, etc.)

### Docker
Ensure Docker daemon is accessible on your production server.

### Build
```bash
npm run build
npm start
```

## Security Considerations

- All API routes are protected with NextAuth middleware
- Passwords are hashed with bcrypt
- Container operations are user-isolated
- CSRF protection via NextAuth
- Environment variables for secrets

## Troubleshooting

### Docker Connection Issues
- Ensure Docker Desktop is running
- Check Docker socket permissions (Linux/Mac)
- Verify DOCKER_HOST environment variable

### Database Connection
- Verify DATABASE_URL is correct
- Check PostgreSQL is running
- Run `npm run prisma:push` to sync schema

### Authentication Issues
- Verify NEXTAUTH_SECRET is set
- Check NEXTAUTH_URL matches your domain
- Ensure Google OAuth credentials are correct (if using)

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

