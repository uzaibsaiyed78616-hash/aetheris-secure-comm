from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.core.websocket_manager import manager
import json

router = APIRouter(tags=["Mesh WebSockets"])

@router.websocket("/ws/mesh/{username}")
async def websocket_endpoint(websocket: WebSocket, username: str):
    await manager.connect(websocket, username)
    
    # Broadcast notification that node is online in mesh
    await manager.broadcast({
        "type": "NODE_STATUS",
        "username": username,
        "status": "online",
        "message": f"Node {username} joined the mesh network."
    })

    try:
        while True:
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            target = message_data.get("target")
            current_hop_count = message_data.get("hopCount", 0)
            
            # Payload with multi-hop support and full media properties
            payload = {
                "sender": username,
                "target": target,
                "content": message_data.get("content"),
                "file_data": message_data.get("file_data", None),
                "type": message_data.get("type", "chat"),
                "fileType": message_data.get("fileType", "file"),
                "hopCount": current_hop_count,
                "timestamp": message_data.get("timestamp")
            }

            # Check if target active connection exists directly
            if target and target in manager.active_connections:
                await manager.send_personal_message(payload, target)
            else:
                # Mesh Multi-Hop Relay Fallback: Increment hop count and broadcast to peer nodes
                payload["type"] = "MESH_RELAY"
                payload["hopCount"] = current_hop_count + 1
                await manager.broadcast(payload)
                
    except WebSocketDisconnect:
        manager.disconnect(username)
        await manager.broadcast({
            "type": "NODE_STATUS",
            "username": username,
            "status": "offline",
            "message": f"Node {username} left the mesh network."
        })