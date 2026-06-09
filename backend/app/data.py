"""
Corporate Ownership Graph Data Processing
Reads corporate entity data from graph-data.json and builds graph-ready output.
"""
import json
from pathlib import Path
from typing import Any, Dict


# Resolve path to graph-data.json relative to this file
DATA_FILE = Path(__file__).parent / "graph-data.json"


def load_raw_data() -> Dict[str, Any]:
    """Load raw ownership data from graph-data.json"""
    if not DATA_FILE.exists():
        raise FileNotFoundError(f"Data file not found: {DATA_FILE}")
    with DATA_FILE.open("r", encoding="utf-8") as f:
        return json.load(f)


def build_graph_data(raw: Dict[str, Any]) -> Dict[str, Any]:
    """
    Transform raw ownership data into graph-ready format with metrics and insights.
    """
    entities = raw.get("entities", [])
    ownership = raw.get("ownership", [])

    # Calculate per-entity metrics
    entity_metrics: Dict[str, Dict[str, Any]] = {}
    for entity in entities:
        eid = entity["id"]
        incoming = len([o for o in ownership if o["child_id"] == eid])
        outgoing = len([o for o in ownership if o["parent_id"] == eid])
        total_ownership = sum(
            o["ownership_percent"] for o in ownership if o["parent_id"] == eid
        )
        entity_metrics[eid] = {
            "incoming_relationships": incoming,
            "outgoing_relationships": outgoing,
            "total_ownership_percent": round(total_ownership, 2),
            "influence_score": round((incoming + outgoing * 2) / 10, 2),
        }

    # Build nodes
    nodes = []
    for entity in entities:
        metrics = entity_metrics.get(entity["id"], {})
        nodes.append(
            {
                "id": entity["id"],
                "label": entity["name"],
                "type": entity["type"],
                "jurisdiction": entity["jurisdiction"],
                "sector": entity["sector"],
                "data": {
                    "name": entity["name"],
                    "type": entity["type"],
                    "sector": entity["sector"],
                    "headquarters": entity["headquarters"],
                    "founded": entity["founded"],
                    "description": entity["description"],
                    **metrics,
                },
            }
        )

    # Build edges
    edges = []
    for own in ownership:
        edges.append(
            {
                "id": own["id"],
                "source": own["parent_id"],
                "target": own["child_id"],
                "data": {
                    "ownership_percent": own["ownership_percent"],
                    "type": own["type"],
                    "acquired": own["acquired"],
                    "label": f"{own['ownership_percent']}%",
                },
            }
        )

    # Sectors & jurisdictions
    sectors: Dict[str, int] = {}
    jurisdictions: Dict[str, int] = {}
    for entity in entities:
        sectors[entity["sector"]] = sectors.get(entity["sector"], 0) + 1
        jurisdictions[entity["jurisdiction"]] = (
            jurisdictions.get(entity["jurisdiction"], 0) + 1
        )

    # Top entities by influence
    sorted_entities = sorted(
        [(e, entity_metrics[e["id"]]) for e in entities],
        key=lambda x: x[1]["influence_score"],
        reverse=True,
    )
    top_entities = [
        {
            "name": e[0]["name"],
            "sector": e[0]["sector"],
            "jurisdiction": e[0]["jurisdiction"],
            "influence_score": e[1]["influence_score"],
            "relationships": e[1]["incoming_relationships"]
            + e[1]["outgoing_relationships"],
        }
        for e in sorted_entities[:5]
    ]

    insights = raw.get("insights", {})

    return {
        "nodes": nodes,
        "edges": edges,
        "metrics": {
            "total_entities": len(entities),
            "total_relationships": len(ownership),
            "unique_sectors": len(sectors),
            "unique_jurisdictions": len(jurisdictions),
            "average_influence_score": round(
                sum(m["influence_score"] for m in entity_metrics.values())
                / len(entity_metrics),
                2,
            )
            if entity_metrics
            else 0,
        },
        "sectors": sectors,
        "jurisdictions": jurisdictions,
        "topEntities": top_entities,
        "insights": insights,
        "sidebar": {
            "whyThisMatters": insights.get("whyThisMatters", ""),
            "whoControls": insights.get("whoControls", ""),
        },
    }


def get_graph_data() -> Dict[str, Any]:
    """Load graph-data.json and return processed graph data."""
    raw = load_raw_data()
    return build_graph_data(raw)
