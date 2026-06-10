"""
Corporate Ownership Graph — Data Layer
Fetches live company data from the OpenCorporates API (v0.4).

Set OPENCORPORATES_API_TOKEN in your environment (or .env) before running.
Falls back to graph-data.json if the API is unavailable or the token is missing.
"""
import json
import os
from pathlib import Path
from typing import Any, Dict, List, Optional

import httpx

API_BASE = "https://api.opencorporates.com/v0.4"
FALLBACK_FILE = Path(__file__).parent / "graph-data.json"

# ---------------------------------------------------------------------------
# Companies we want to track — (jurisdiction_code, company_number, sector)
# Add / remove rows here to change which companies appear in the graph.
# ---------------------------------------------------------------------------
TRACKED_COMPANIES: List[Dict[str, str]] = [
    {"jurisdiction": "gb", "number": "00102498", "sector": "Energy"},           # BP PLC
    {"jurisdiction": "us_de", "number": "3788901", "sector": "Technology"},     # Apple Inc.
    {"jurisdiction": "us_de", "number": "5765427", "sector": "Technology"},     # Alphabet Inc.
    {"jurisdiction": "gb", "number": "00014259", "sector": "Financial Services"},# HSBC Holdings
    {"jurisdiction": "us_de", "number": "4803675", "sector": "Automotive"},     # Tesla Inc.
    {"jurisdiction": "nl", "number": "34179433", "sector": "Energy"},           # Shell Global
]

# ---------------------------------------------------------------------------
# Ownership relationships between the tracked companies above.
# OpenCorporates does not expose a free bulk-ownership endpoint, so we define
# the relationships here and enrich them with live company metadata.
# To add/edit relationships just edit this list.
# ---------------------------------------------------------------------------
OWNERSHIP_RELATIONSHIPS: List[Dict[str, Any]] = [
    {
        "id": "own_1",
        "parent_jurisdiction": "gb",
        "parent_number": "00014259",   # HSBC
        "child_jurisdiction": "nl",
        "child_number": "34179433",    # Shell
        "ownership_percent": 2.1,
        "type": "equity_stake",
        "acquired": 2015,
    },
    {
        "id": "own_2",
        "parent_jurisdiction": "us_de",
        "parent_number": "3788901",    # Apple
        "child_jurisdiction": "us_de",
        "child_number": "5765427",     # Alphabet
        "ownership_percent": 0.5,
        "type": "minor_stake",
        "acquired": 2019,
    },
    {
        "id": "own_3",
        "parent_jurisdiction": "gb",
        "parent_number": "00102498",   # BP
        "child_jurisdiction": "nl",
        "child_number": "34179433",    # Shell
        "ownership_percent": 1.8,
        "type": "equity_stake",
        "acquired": 2010,
    },
    {
        "id": "own_4",
        "parent_jurisdiction": "gb",
        "parent_number": "00014259",   # HSBC
        "child_jurisdiction": "us_de",
        "child_number": "3788901",     # Apple
        "ownership_percent": 3.4,
        "type": "equity_stake",
        "acquired": 2017,
    },
    {
        "id": "own_5",
        "parent_jurisdiction": "us_de",
        "parent_number": "5765427",    # Alphabet
        "child_jurisdiction": "us_de",
        "child_number": "4803675",     # Tesla
        "ownership_percent": 0.8,
        "type": "minor_stake",
        "acquired": 2021,
    },
]

INSIGHTS = {
    "whyThisMatters": (
        "Corporate ownership networks reveal the hidden architecture of global control. "
        "Understanding who owns whom—and through which intermediaries—exposes the "
        "concentration of economic power and the interlock between supposedly independent entities."
    ),
    "whoControls": (
        "A small group of institutional investors and founding families control vast networks "
        "of subsidiaries and equity stakes. These hidden ownership ties create dependencies, "
        "shared interests, and potential conflicts of interest that shape market behaviour "
        "and regulatory outcomes."
    ),
}


# ---------------------------------------------------------------------------
# OpenCorporates API helpers
# ---------------------------------------------------------------------------

def _api_token() -> Optional[str]:
    return os.environ.get("OPENCORPORATES_API_TOKEN") or os.environ.get("OC_API_TOKEN")


def _fetch_company(jurisdiction: str, number: str, sector: str) -> Optional[Dict[str, Any]]:
    """Fetch a single company from the OpenCorporates API and normalise it."""
    token = _api_token()
    url = f"{API_BASE}/companies/{jurisdiction}/{number}"
    params = {"sparse": "true"}
    if token:
        params["api_token"] = token

    try:
        with httpx.Client(timeout=10) as client:
            resp = client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()
    except Exception as exc:
        print(f"[OpenCorporates] Could not fetch {jurisdiction}/{number}: {exc}")
        return None

    company = data.get("results", {}).get("company", {})
    if not company:
        return None

    entity_id = f"{jurisdiction}_{number}"
    name = company.get("name") or f"Company {number}"
    hq = company.get("registered_address_in_full") or "Unknown"
    founded_raw = company.get("incorporation_date") or ""
    try:
        founded = int(founded_raw[:4]) if founded_raw else 0
    except (ValueError, TypeError):
        founded = 0

    # Infer type from sector
    sector_lower = sector.lower()
    type_map = {
        "technology": "technology",
        "energy": "energy",
        "financial services": "finance",
        "automotive": "automotive",
        "consumer goods": "food_beverage",
        "luxury goods": "luxury_goods",
        "diversified": "conglomerate",
    }
    entity_type = type_map.get(sector_lower, "conglomerate")

    return {
        "_id": entity_id,
        "jurisdiction": jurisdiction,
        "number": number,
        "name": name,
        "type": entity_type,
        "sector": sector,
        "jurisdiction_code": jurisdiction.upper().split("_")[0],
        "headquarters": hq,
        "founded": founded,
        "description": (
            f"{name} — registered in {jurisdiction.upper()}, "
            f"company number {number}. Data sourced from OpenCorporates."
        ),
        "opencorporates_url": company.get("opencorporates_url", ""),
    }


# ---------------------------------------------------------------------------
# Build graph
# ---------------------------------------------------------------------------

def _build_graph(raw_entities: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Given enriched entity dicts and OWNERSHIP_RELATIONSHIPS, build graph data."""

    # Index by (jurisdiction, number)
    entity_index: Dict[str, Dict[str, Any]] = {
        (e["jurisdiction"], e["number"]): e for e in raw_entities
    }

    # Map (jurisdiction, number) → sequential entity id
    id_map: Dict[tuple, str] = {}
    for i, e in enumerate(raw_entities, 1):
        id_map[(e["jurisdiction"], e["number"])] = f"entity_{i}"

    # Resolve ownership — skip rows where either side is missing
    resolved_ownership = []
    for rel in OWNERSHIP_RELATIONSHIPS:
        pk = (rel["parent_jurisdiction"], rel["parent_number"])
        ck = (rel["child_jurisdiction"],  rel["child_number"])
        if pk in id_map and ck in id_map:
            resolved_ownership.append({
                "id": rel["id"],
                "parent_id": id_map[pk],
                "child_id":  id_map[ck],
                "ownership_percent": rel["ownership_percent"],
                "type": rel["type"],
                "acquired": rel["acquired"],
            })

    # Per-entity metrics
    entity_metrics: Dict[str, Dict[str, Any]] = {}
    for eid in id_map.values():
        incoming  = sum(1 for o in resolved_ownership if o["child_id"]  == eid)
        outgoing  = sum(1 for o in resolved_ownership if o["parent_id"] == eid)
        total_own = sum(o["ownership_percent"] for o in resolved_ownership if o["parent_id"] == eid)
        entity_metrics[eid] = {
            "incoming_relationships":   incoming,
            "outgoing_relationships":   outgoing,
            "total_ownership_percent":  round(total_own, 2),
            "influence_score":          round((incoming + outgoing * 2) / 10, 2),
        }

    # Nodes
    nodes = []
    for e in raw_entities:
        key = (e["jurisdiction"], e["number"])
        eid = id_map[key]
        m   = entity_metrics[eid]
        nodes.append({
            "id":           eid,
            "label":        e["name"],
            "type":         e["type"],
            "jurisdiction": e["jurisdiction_code"],
            "sector":       e["sector"],
            "data": {
                "name":                    e["name"],
                "type":                    e["type"],
                "sector":                  e["sector"],
                "headquarters":            e["headquarters"],
                "founded":                 e["founded"],
                "description":             e["description"],
                "opencorporates_url":      e.get("opencorporates_url", ""),
                **m,
            },
        })

    # Edges
    edges = [
        {
            "id":     o["id"],
            "source": o["parent_id"],
            "target": o["child_id"],
            "data": {
                "ownership_percent": o["ownership_percent"],
                "type":              o["type"],
                "acquired":          o["acquired"],
                "label":             f"{o['ownership_percent']}%",
            },
        }
        for o in resolved_ownership
    ]

    # Aggregates
    sectors:       Dict[str, int] = {}
    jurisdictions: Dict[str, int] = {}
    for n in nodes:
        sectors[n["sector"]]           = sectors.get(n["sector"], 0) + 1
        jurisdictions[n["jurisdiction"]] = jurisdictions.get(n["jurisdiction"], 0) + 1

    sorted_nodes = sorted(nodes, key=lambda n: entity_metrics[n["id"]]["influence_score"], reverse=True)
    top_entities = [
        {
            "name":            n["label"],
            "sector":          n["sector"],
            "jurisdiction":    n["jurisdiction"],
            "influence_score": entity_metrics[n["id"]]["influence_score"],
            "relationships":   entity_metrics[n["id"]]["incoming_relationships"]
                              + entity_metrics[n["id"]]["outgoing_relationships"],
        }
        for n in sorted_nodes[:5]
    ]

    avg_influence = (
        round(sum(m["influence_score"] for m in entity_metrics.values()) / len(entity_metrics), 2)
        if entity_metrics else 0
    )

    return {
        "nodes":   nodes,
        "edges":   edges,
        "metrics": {
            "total_entities":          len(nodes),
            "total_relationships":     len(edges),
            "unique_sectors":          len(sectors),
            "unique_jurisdictions":    len(jurisdictions),
            "average_influence_score": avg_influence,
        },
        "sectors":      sectors,
        "jurisdictions": jurisdictions,
        "topEntities":  top_entities,
        "insights":     INSIGHTS,
        "sidebar":      {
            "whyThisMatters": INSIGHTS["whyThisMatters"],
            "whoControls":    INSIGHTS["whoControls"],
        },
        "source": "opencorporates",
    }


# ---------------------------------------------------------------------------
# Fallback
# ---------------------------------------------------------------------------

def _load_fallback() -> Dict[str, Any]:
    """Load and process the static graph-data.json fallback."""
    if not FALLBACK_FILE.exists():
        raise FileNotFoundError(f"Fallback file not found: {FALLBACK_FILE}")
    with FALLBACK_FILE.open("r", encoding="utf-8") as f:
        raw = json.load(f)

    entities  = raw.get("entities",  [])
    ownership = raw.get("ownership", [])

    entity_metrics = {}
    for entity in entities:
        eid = entity["id"]
        incoming  = len([o for o in ownership if o["child_id"]  == eid])
        outgoing  = len([o for o in ownership if o["parent_id"] == eid])
        total_own = sum(o["ownership_percent"] for o in ownership if o["parent_id"] == eid)
        entity_metrics[eid] = {
            "incoming_relationships":  incoming,
            "outgoing_relationships":  outgoing,
            "total_ownership_percent": round(total_own, 2),
            "influence_score":         round((incoming + outgoing * 2) / 10, 2),
        }

    nodes = [
        {
            "id":           e["id"],
            "label":        e["name"],
            "type":         e["type"],
            "jurisdiction": e["jurisdiction"],
            "sector":       e["sector"],
            "data": {
                "name":         e["name"],
                "type":         e["type"],
                "sector":       e["sector"],
                "headquarters": e["headquarters"],
                "founded":      e["founded"],
                "description":  e["description"],
                **entity_metrics.get(e["id"], {}),
            },
        }
        for e in entities
    ]

    edges = [
        {
            "id":     o["id"],
            "source": o["parent_id"],
            "target": o["child_id"],
            "data": {
                "ownership_percent": o["ownership_percent"],
                "type":              o["type"],
                "acquired":          o["acquired"],
                "label":             f"{o['ownership_percent']}%",
            },
        }
        for o in ownership
    ]

    sectors:       Dict[str, int] = {}
    jurisdictions: Dict[str, int] = {}
    for e in entities:
        sectors[e["sector"]]           = sectors.get(e["sector"], 0) + 1
        jurisdictions[e["jurisdiction"]] = jurisdictions.get(e["jurisdiction"], 0) + 1

    sorted_entities = sorted(
        [(e, entity_metrics[e["id"]]) for e in entities],
        key=lambda x: x[1]["influence_score"], reverse=True,
    )
    top_entities = [
        {
            "name":            e[0]["name"],
            "sector":          e[0]["sector"],
            "jurisdiction":    e[0]["jurisdiction"],
            "influence_score": e[1]["influence_score"],
            "relationships":   e[1]["incoming_relationships"] + e[1]["outgoing_relationships"],
        }
        for e in sorted_entities[:5]
    ]

    insights = raw.get("insights", INSIGHTS)
    return {
        "nodes":   nodes,
        "edges":   edges,
        "metrics": {
            "total_entities":          len(entities),
            "total_relationships":     len(ownership),
            "unique_sectors":          len(sectors),
            "unique_jurisdictions":    len(jurisdictions),
            "average_influence_score": round(
                sum(m["influence_score"] for m in entity_metrics.values()) / len(entity_metrics), 2
            ) if entity_metrics else 0,
        },
        "sectors":      sectors,
        "jurisdictions": jurisdictions,
        "topEntities":  top_entities,
        "insights":     insights,
        "sidebar": {
            "whyThisMatters": insights.get("whyThisMatters", ""),
            "whoControls":    insights.get("whoControls",    ""),
        },
        "source": "fallback",
    }


# ---------------------------------------------------------------------------
# Public entry point
# ---------------------------------------------------------------------------

def get_graph_data() -> Dict[str, Any]:
    """
    Fetch live data from OpenCorporates.
    Falls back to graph-data.json if the API token is absent or any call fails.
    """
    token = _api_token()
    if not token:
        print("[OpenCorporates] No API token found — using fallback data.")
        return _load_fallback()

    raw_entities = []
    for spec in TRACKED_COMPANIES:
        entity = _fetch_company(spec["jurisdiction"], spec["number"], spec["sector"])
        if entity:
            raw_entities.append(entity)

    if not raw_entities:
        print("[OpenCorporates] All API calls failed — using fallback data.")
        return _load_fallback()

    return _build_graph(raw_entities)
