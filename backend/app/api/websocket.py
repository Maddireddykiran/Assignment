from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from sqlalchemy.orm import Session
from typing import List, Dict
import json
from app.database.database import get_db
from app.models.models import Organization

router = APIRouter()


class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, org_slug: str):
        await websocket.accept()
        if org_slug not in self.active_connections:
            self.active_connections[org_slug] = []
        self.active_connections[org_slug].append(websocket)

    def disconnect(self, websocket: WebSocket, org_slug: str):
        if org_slug in self.active_connections:
            self.active_connections[org_slug].remove(websocket)
            if not self.active_connections[org_slug]:
                del self.active_connections[org_slug]

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast_to_organization(self, message: dict, org_slug: str):
        if org_slug in self.active_connections:
            for connection in self.active_connections[org_slug]:
                try:
                    await connection.send_text(json.dumps(message))
                except:
                    # Remove broken connections
                    self.active_connections[org_slug].remove(connection)


manager = ConnectionManager()


@router.websocket("/ws/{org_slug}")
async def websocket_endpoint(
    websocket: WebSocket, 
    org_slug: str,
    db: Session = Depends(get_db)
):
    # Verify organization exists
    organization = db.query(Organization).filter(
        Organization.slug == org_slug
    ).first()
    
    if not organization:
        await websocket.close(code=4004, reason="Organization not found")
        return
    
    await manager.connect(websocket, org_slug)
    
    try:
        while True:
            # Keep connection alive and listen for messages
            data = await websocket.receive_text()
            # Echo back for now (can be extended for client-to-server messages)
            await manager.send_personal_message(f"Message received: {data}", websocket)
    except WebSocketDisconnect:
        manager.disconnect(websocket, org_slug)


# Function to broadcast status updates (to be called from other endpoints)
async def broadcast_status_update(org_slug: str, update_type: str, data: dict):
    message = {
        "type": update_type,
        "data": data,
        "timestamp": data.get("updated_at") or data.get("created_at")
    }
    await manager.broadcast_to_organization(message, org_slug)
