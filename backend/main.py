from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Database engine aur Base import karo taaki tables auto-create ho sakein
from app.core.database import engine, Base
from app.api.auth import router as auth_router
from app.api.websocket_chat import router as ws_router

# Server start hote hi PostgreSQL mein tables create kar dega agar nahi bani hain
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Aetheris Secure Comm Backend")

# Enable CORS for Frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Auth Router (Endpoint ban jayega: /api/auth/register aur /api/auth/login)
app.include_router(auth_router, prefix="/api")

# Include WebSocket Router (Endpoint ban jayega: /api/ws/mesh/{username})
app.include_router(ws_router, prefix="/api")

@app.get("/")
def root():
    return {"status": "Aetheris Secure Mesh PostgreSQL Backend Running"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000, reload=False)