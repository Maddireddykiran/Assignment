from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.database import engine
from app.models import models
from app.api import auth, services, incidents, organizations, public, websocket, teams, users

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Status Page API",
    description="A comprehensive status page application API",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["authentication"])
app.include_router(users.router, prefix="/api/auth", tags=["users"])
app.include_router(organizations.router, prefix="/api/organizations", tags=["organizations"])
app.include_router(teams.router, prefix="/api/teams", tags=["teams"])
app.include_router(services.router, prefix="/api/services", tags=["services"])
app.include_router(incidents.router, prefix="/api/incidents", tags=["incidents"])
app.include_router(public.router, prefix="/api/public", tags=["public"])
app.include_router(websocket.router, prefix="/api", tags=["websocket"])


@app.get("/")
def read_root():
    return {"message": "Status Page API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
