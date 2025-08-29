# Deployment Guide

## Prerequisites
- Backend deployed on Render using Blueprint
- Frontend deployed on Vercel
- Environment variables configured

## Backend Deployment (Render Blueprint)

### Option 1: Deploy via Blueprint (Recommended)

1. **Using render.yaml Blueprint**
   - Push your code to GitHub repository
   - Go to Render Dashboard
   - Click "New +" → "Blueprint"
   - Connect your GitHub repository
   - Render will automatically detect and use the `render.yaml` file
   - Review the configuration and click "Apply"

2. **Blueprint Configuration (render.yaml)**
   ```yaml
   services:
     - type: web
       name: statuspage-backend
       runtime: python
       plan: starter
       buildCommand: pip install -r backend/requirements.txt
       startCommand: cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
       envVars:
         - key: DATABASE_URL
           value: sqlite:///./statuspage.db
         - key: SECRET_KEY
           generateValue: true
         - key: ACCESS_TOKEN_EXPIRE_MINUTES
           value: 30
       disk:
         name: statuspage-data
         mountPath: /opt/render/project/src/backend
         sizeGB: 1
   ```

### Option 2: Manual Web Service Setup

1. **Connect Repository**
   - Go to Render Dashboard
   - Click "New +" → "Web Service"
   - Connect your GitHub repository

2. **Configure Service**
   - Name: `statuspage-backend`
   - Runtime: `Python 3`
   - Build Command: `pip install -r backend/requirements.txt`
   - Start Command: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`

3. **Environment Variables**
   ```
   DATABASE_URL=sqlite:///./statuspage.db
   SECRET_KEY=your-generated-secret-key
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   ```

4. **Add Persistent Disk**
   - Name: `statuspage-data`
   - Mount Path: `/opt/render/project/src/backend`
   - Size: 1GB

## Frontend Deployment (Vercel)

1. **Connect Repository**
   - Go to Vercel Dashboard
   - Click "New Project"
   - Import your GitHub repository

2. **Configure Build Settings**
   - Framework Preset: `Create React App`
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `build`

3. **Environment Variables**
   ```
   REACT_APP_API_URL=https://your-backend-url.onrender.com
   ```

4. **Update vercel.json Configuration**
   - The `vercel.json` file is already configured for proper routing
   - Update the API URL in the env section after backend deployment

## Quick Deployment Steps

### 1. Backend (Render Blueprint)
```bash
# 1. Push to GitHub
git add .
git commit -m "Deploy to production"
git push origin main

# 2. Go to Render Dashboard
# 3. Click "New +" → "Blueprint" 
# 4. Connect GitHub repo
# 5. Render auto-detects render.yaml
# 6. Click "Apply" to deploy
```

### 2. Frontend (Vercel)
```bash
# 1. Go to Vercel Dashboard
# 2. Click "New Project"
# 3. Import GitHub repository
# 4. Set Root Directory: frontend
# 5. Add environment variable: REACT_APP_API_URL
# 6. Deploy
```

### 3. Update Frontend API URL
After backend deployment, update the frontend environment variable:
- Copy your Render backend URL (e.g., `https://statuspage-backend.onrender.com`)
- Go to Vercel Dashboard → Project → Settings → Environment Variables
- Update `REACT_APP_API_URL` with your backend URL
- Redeploy frontend

## Local Development

### Using Docker Compose
```bash
docker-compose up -d
```

### Manual Setup
```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend
cd frontend
npm install
npm start
```

## Features Implemented

✅ **User Authentication**
- JWT-based authentication
- Login/Register functionality
- Protected routes

✅ **Team Management**
- Create and manage teams
- Add team members
- Team-based service organization

✅ **Organization Support (Multi-tenant)**
- Organization creation and management
- Unique organization slugs
- Multi-tenant data isolation

✅ **Service Management**
- CRUD operations for services
- Status management (Operational, Degraded, Partial Outage, Major Outage)
- Service-team associations

✅ **Incident Management**
- Create, update, and resolve incidents
- Associate incidents with services
- Incident updates and timeline
- Status tracking (Investigating, Identified, Monitoring, Resolved)

✅ **Real-time Updates**
- WebSocket connections for live updates
- Real-time status changes
- Organization-specific broadcasting

✅ **Public Status Page**
- Public-facing status display
- Service status overview
- Active incidents display
- Historical incident timeline

✅ **Clean UI Design**
- Linear-inspired minimalistic design
- Tailwind CSS styling
- Responsive design
- Clean component structure

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user

### Organizations
- `POST /api/organizations/` - Create organization
- `GET /api/organizations/me` - Get user's organization
- `POST /api/organizations/join-by-name` - Join organization

### Services
- `GET /api/services/` - List services
- `POST /api/services/` - Create service
- `PUT /api/services/{id}` - Update service
- `DELETE /api/services/{id}` - Delete service

### Incidents
- `GET /api/incidents/` - List incidents
- `POST /api/incidents/` - Create incident
- `PUT /api/incidents/{id}` - Update incident
- `POST /api/incidents/{id}/updates` - Add incident update

### Teams
- `GET /api/teams/` - List teams
- `POST /api/teams/` - Create team
- `POST /api/teams/{id}/members` - Add team member

### Public API
- `GET /api/public/{org_slug}` - Public status page
- `GET /api/public/{org_slug}/incidents` - Public incidents

### WebSocket
- `WS /api/ws/{org_slug}` - Real-time updates

## Architecture

- **Backend**: FastAPI with SQLAlchemy ORM
- **Database**: SQLite (production-ready with PostgreSQL)
- **Frontend**: React 18 with React Query
- **Styling**: Tailwind CSS
- **Authentication**: JWT tokens
- **Real-time**: WebSocket connections
- **Deployment**: Render (backend) + Vercel (frontend)
