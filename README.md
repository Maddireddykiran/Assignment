# StatusPage Application

A comprehensive status page application similar to StatusPage.io, built with FastAPI backend and React frontend. This application allows organizations to manage services, track incidents, and provide a public-facing status page for customers.

## Features

### Core Features
- **User Authentication & Authorization** - JWT-based authentication system
- **Multi-tenant Organization Support** - Each organization has its own status page
- **Service Management** - CRUD operations for services with status tracking
- **Incident Management** - Create, update, and resolve incidents with status updates
- **Real-time Updates** - WebSocket connections for live status updates
- **Public Status Page** - Clean, responsive public interface for customers
- **Team Management** - Organize users into teams within organizations

### Service Status Types
- **Operational** - Service is working normally
- **Degraded Performance** - Service is working but with reduced performance
- **Partial Outage** - Some features of the service are unavailable
- **Major Outage** - Service is completely unavailable

### Incident Management
- **Incident Types** - Incidents and Scheduled Maintenance
- **Status Tracking** - Investigating → Identified → Monitoring → Resolved
- **Updates** - Add timeline updates to incidents
- **Service Association** - Link incidents to affected services

## Technology Stack

### Backend
- **FastAPI** - Modern, fast web framework for building APIs
- **SQLAlchemy** - SQL toolkit and ORM
- **PostgreSQL/SQLite** - Database (configurable)
- **JWT Authentication** - Secure token-based authentication
- **WebSockets** - Real-time communication
- **Pydantic** - Data validation using Python type annotations

### Frontend
- **React 18** - Modern React with hooks
- **React Router** - Client-side routing
- **React Query** - Server state management
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API calls

## Project Structure

```
Assessment/
├── backend/
│   ├── app/
│   │   ├── api/           # API endpoints
│   │   │   ├── auth.py    # Authentication endpoints
│   │   │   ├── services.py # Service management
│   │   │   ├── incidents.py # Incident management
│   │   │   ├── organizations.py # Organization management
│   │   │   ├── public.py  # Public status page API
│   │   │   └── websocket.py # WebSocket connections
│   │   ├── core/          # Core functionality
│   │   │   ├── config.py  # Configuration settings
│   │   │   ├── security.py # Authentication & security
│   │   │   └── deps.py    # Dependencies
│   │   ├── database/      # Database configuration
│   │   ├── models/        # SQLAlchemy models
│   │   ├── schemas/       # Pydantic schemas
│   │   └── main.py        # FastAPI application
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts
│   │   ├── pages/         # Page components
│   │   └── App.js         # Main application
│   ├── public/
│   └── package.json
├── .env.example
└── README.md
```

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   ```bash
   # Copy the example file
   cp ../.env.example .env
   
   # Edit .env with your settings
   # For development, you can use the default SQLite database
   ```

5. **Run the backend server**
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

   The API will be available at `http://localhost:8000`
   API documentation at `http://localhost:8000/docs`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

   The application will be available at `http://localhost:3000`

## Usage Guide

### Getting Started

1. **Register an Account**
   - Visit `http://localhost:3000/register`
   - Create your account with email and password

2. **Create an Organization**
   - After login, create your organization
   - Set a unique slug for your public status page

3. **Add Services**
   - Navigate to Services section
   - Add your services (e.g., "Website", "API", "Database")
   - Set initial status for each service

4. **View Public Status Page**
   - Visit `http://localhost:3000/status/{your-org-slug}`
   - This is the public page your customers will see

### Managing Services

- **Create Service**: Add new services with name, description, and initial status
- **Update Status**: Change service status when issues occur
- **Edit Details**: Modify service information
- **Delete Service**: Remove services no longer needed

### Managing Incidents

- **Create Incident**: Report new incidents or scheduled maintenance
- **Add Updates**: Provide timeline updates as you work on resolution
- **Change Status**: Update incident status (Investigating → Identified → Monitoring → Resolved)
- **Associate Services**: Link incidents to affected services

### Real-time Updates

The public status page automatically receives real-time updates via WebSocket connections. When you update a service status or incident, all connected users will see the changes immediately.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Organizations
- `GET /api/organizations/` - List organizations
- `POST /api/organizations/` - Create organization
- `GET /api/organizations/current` - Get current user's organization

### Services
- `GET /api/services/` - List services
- `POST /api/services/` - Create service
- `GET /api/services/{id}` - Get service details
- `PUT /api/services/{id}` - Update service
- `DELETE /api/services/{id}` - Delete service

### Incidents
- `GET /api/incidents/` - List incidents
- `POST /api/incidents/` - Create incident
- `GET /api/incidents/{id}` - Get incident details
- `PUT /api/incidents/{id}` - Update incident
- `POST /api/incidents/{id}/updates` - Add incident update
- `GET /api/incidents/{id}/updates` - Get incident updates

### Public API
- `GET /api/public/{org_slug}` - Get public status page data
- `GET /api/public/{org_slug}/incidents` - Get public incidents

### WebSocket
- `WS /api/ws/{org_slug}` - Real-time updates for organization

## Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL=sqlite:///./statuspage.db
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

For production with PostgreSQL:
```env
DATABASE_URL=postgresql://username:password@localhost/statuspage_db
```

### Database

The application uses SQLite by default for development. For production, configure PostgreSQL:

1. Install PostgreSQL
2. Create a database
3. Update `DATABASE_URL` in `.env`
4. Run the application (tables will be created automatically)

## Development

### Code Quality
- Backend follows FastAPI best practices
- Frontend uses modern React patterns with hooks
- Proper separation of concerns
- Comprehensive error handling

### Security
- JWT-based authentication
- Password hashing with bcrypt
- CORS configuration for frontend
- Input validation with Pydantic

### Scalability
- Multi-tenant architecture
- Efficient database queries
- Real-time updates with WebSockets
- Responsive design for all devices

## Deployment

### Backend Deployment
```bash
# Install production dependencies
pip install -r requirements.txt

# Set production environment variables
export DATABASE_URL=postgresql://...
export SECRET_KEY=your-production-secret

# Run with production server
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Frontend Deployment
```bash
# Build for production
npm run build

# Serve static files with your preferred web server
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please create an issue in the repository.
