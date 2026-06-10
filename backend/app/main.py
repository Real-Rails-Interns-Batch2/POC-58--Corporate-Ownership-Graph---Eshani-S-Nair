"""
Corporate Ownership Graph — FastAPI Backend
Serves live ownership network data sourced from the OpenCorporates API.
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.data import get_graph_data

app = FastAPI(
    title="Corporate Ownership Graph API",
    description="FastAPI backend for the Corporate Ownership Graph — data sourced from OpenCorporates.",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "corporate-ownership-graph"}


@app.get("/graph-data")
def graph_data():
    try:
        data = get_graph_data()
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load graph data: {str(e)}")


@app.get("/search")
def search(q: str = ""):
    if not q:
        raise HTTPException(status_code=400, detail="Query parameter 'q' is required")
    try:
        data = get_graph_data()
        nodes = data.get("nodes", [])
        results = [
            {"id": n["id"], "label": n["label"], "sector": n.get("sector", ""), "jurisdiction": n.get("jurisdiction", "")}
            for n in nodes if q.lower() in n["label"].lower()
        ]
        return {"results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")


@app.get("/download-snapshot")
def download_snapshot():
    try:
        data = get_graph_data()
        return JSONResponse(
            content=data,
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=ownership_graph.json"},
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate snapshot: {str(e)}")
