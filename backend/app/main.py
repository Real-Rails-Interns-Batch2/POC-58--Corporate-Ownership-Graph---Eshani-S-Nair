"""
Corporate Ownership Graph - FastAPI Backend
Serves ownership network data for the Real Rails Intelligence Library
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
import json
from pathlib import Path

from app.data import get_graph_data

app = FastAPI(
    title="Corporate Ownership Graph API",
    description="FastAPI backend for the Corporate Ownership Graph demo.",
    version="0.1.0",
)

# Enable CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    """Health check endpoint"""
    return {"status": "ok", "service": "corporate-ownership-graph"}


@app.get("/graph-data")
def graph_data():
    """Get the corporate ownership graph data"""
    try:
        data = get_graph_data()
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load graph data: {str(e)}")


@app.get("/search")
def search(q: str = ""):
    """Search entities by name"""
    if not q:
        raise HTTPException(status_code=400, detail="Query parameter 'q' is required")
    
    try:
        data = get_graph_data()
        nodes = data.get("nodes", [])
        results = [
            {
                "id": node["id"],
                "label": node["label"],
                "sector": node.get("sector", ""),
                "jurisdiction": node.get("jurisdiction", "")
            }
            for node in nodes
            if q.lower() in node["label"].lower()
        ]
        return {"results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")


@app.get("/download-snapshot")
def download_snapshot():
    """Download the graph snapshot as JSON"""
    try:
        data = get_graph_data()
        return JSONResponse(
            content=data,
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=ownership_graph.json"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate snapshot: {str(e)}")
