"""
Corporate Ownership Graph Data Processing
Generates mock corporate entity data with ownership relationships
"""
import json
from pathlib import Path
from typing import Any, Dict, List


def load_mock_data() -> Dict[str, Any]:
    """Load mock corporate ownership data"""
    return {
        "entities": [
            {
                "id": "entity_1",
                "name": "Berkshire Hathaway",
                "type": "conglomerate",
                "jurisdiction": "US",
                "sector": "Diversified",
                "founded": 1956,
                "headquarters": "Omaha, Nebraska",
                "description": "Multi-sector holding company with diverse investments"
            },
            {
                "id": "entity_2",
                "name": "Apple Inc.",
                "type": "technology",
                "jurisdiction": "US",
                "sector": "Technology",
                "founded": 1976,
                "headquarters": "Cupertino, California",
                "description": "Consumer electronics and software company"
            },
            {
                "id": "entity_3",
                "name": "Alphabet Inc.",
                "type": "technology",
                "jurisdiction": "US",
                "sector": "Technology",
                "founded": 2015,
                "headquarters": "Mountain View, California",
                "description": "Holding company for Google and other tech ventures"
            },
            {
                "id": "entity_4",
                "name": "Nestlé SA",
                "type": "food_beverage",
                "jurisdiction": "CH",
                "sector": "Consumer Goods",
                "founded": 1866,
                "headquarters": "Vevey, Switzerland",
                "description": "Global food and beverage multinational"
            },
            {
                "id": "entity_5",
                "name": "Shell Global",
                "type": "energy",
                "jurisdiction": "NL",
                "sector": "Energy",
                "founded": 1907,
                "headquarters": "The Hague, Netherlands",
                "description": "Oil and gas energy corporation"
            },
            {
                "id": "entity_6",
                "name": "Saudi Aramco",
                "type": "energy",
                "jurisdiction": "SA",
                "sector": "Energy",
                "founded": 1933,
                "headquarters": "Dhahran, Saudi Arabia",
                "description": "Integrated oil and gas company"
            },
            {
                "id": "entity_7",
                "name": "LVMH Moët Hennessy",
                "type": "luxury_goods",
                "jurisdiction": "FR",
                "sector": "Consumer Goods",
                "founded": 1987,
                "headquarters": "Paris, France",
                "description": "Luxury goods conglomerate"
            },
            {
                "id": "entity_8",
                "name": "Tesla Inc.",
                "type": "automotive",
                "jurisdiction": "US",
                "sector": "Automotive",
                "founded": 2003,
                "headquarters": "Austin, Texas",
                "description": "Electric vehicle and energy company"
            },
            {
                "id": "entity_9",
                "name": "Tata Group",
                "type": "conglomerate",
                "jurisdiction": "IN",
                "sector": "Diversified",
                "founded": 1868,
                "headquarters": "Mumbai, India",
                "description": "Indian multinational conglomerate"
            },
            {
                "id": "entity_10",
                "name": "HSBC Holdings",
                "type": "finance",
                "jurisdiction": "GB",
                "sector": "Financial Services",
                "founded": 1865,
                "headquarters": "London, United Kingdom",
                "description": "Global banking and financial services"
            }
        ],
        "ownership": [
            {
                "id": "own_1",
                "parent_id": "entity_1",
                "child_id": "entity_2",
                "ownership_percent": 5.4,
                "type": "equity_stake",
                "acquired": 2016
            },
            {
                "id": "own_2",
                "parent_id": "entity_1",
                "child_id": "entity_10",
                "ownership_percent": 8.3,
                "type": "equity_stake",
                "acquired": 1987
            },
            {
                "id": "own_3",
                "parent_id": "entity_3",
                "child_id": "entity_2",
                "ownership_percent": 0.01,
                "type": "minor_stake",
                "acquired": 2020
            },
            {
                "id": "own_4",
                "parent_id": "entity_7",
                "child_id": "entity_4",
                "ownership_percent": 3.2,
                "type": "equity_stake",
                "acquired": 2018
            },
            {
                "id": "own_5",
                "parent_id": "entity_1",
                "child_id": "entity_9",
                "ownership_percent": 2.5,
                "type": "equity_stake",
                "acquired": 2008
            },
            {
                "id": "own_6",
                "parent_id": "entity_9",
                "child_id": "entity_10",
                "ownership_percent": 1.8,
                "type": "equity_stake",
                "acquired": 2010
            }
        ],
        "insights": {
            "whyThisMatters": "Corporate ownership networks reveal the hidden architecture of global control. Understanding who owns whom—and through which intermediaries—exposes the concentration of economic power and the interlock between supposedly independent entities.",
            "whoControls": "A small group of institutional investors and founding families control vast networks of subsidiaries and equity stakes. These hidden ownership ties create dependencies, shared interests, and potential conflicts of interest that shape market behavior and regulatory outcomes."
        }
    }


def build_graph_data(raw: Dict[str, Any]) -> Dict[str, Any]:
    """
    Transform raw ownership data into graph-ready format with metrics and insights
    """
    entities = raw.get("entities", [])
    ownership = raw.get("ownership", [])
    
    # Calculate entity metrics
    entity_metrics = {}
    for entity in entities:
        entity_id = entity["id"]
        incoming = len([o for o in ownership if o["child_id"] == entity_id])
        outgoing = len([o for o in ownership if o["parent_id"] == entity_id])
        total_ownership = sum(o["ownership_percent"] for o in ownership if o["parent_id"] == entity_id)
        
        entity_metrics[entity_id] = {
            "incoming_relationships": incoming,
            "outgoing_relationships": outgoing,
            "total_ownership_percent": round(total_ownership, 2),
            "influence_score": round((incoming + outgoing * 2) / 10, 2)
        }
    
    # Build nodes for graph visualization
    nodes = []
    for entity in entities:
        metrics = entity_metrics.get(entity["id"], {})
        nodes.append({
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
                **metrics
            }
        })
    
    # Build edges for graph visualization
    edges = []
    for own in ownership:
        edges.append({
            "id": own["id"],
            "source": own["parent_id"],
            "target": own["child_id"],
            "data": {
                "ownership_percent": own["ownership_percent"],
                "type": own["type"],
                "acquired": own["acquired"],
                "label": f"{own['ownership_percent']}%"
            }
        })
    
    # Get top influencers and sectors
    sorted_entities = sorted(
        [(e, entity_metrics[e["id"]]) for e in entities],
        key=lambda x: x[1]["influence_score"],
        reverse=True
    )
    
    top_entities = [
        {
            "name": e[0]["name"],
            "sector": e[0]["sector"],
            "jurisdiction": e[0]["jurisdiction"],
            "influence_score": e[1]["influence_score"],
            "relationships": e[1]["incoming_relationships"] + e[1]["outgoing_relationships"]
        }
        for e in sorted_entities[:5]
    ]
    
    sectors = {}
    for entity in entities:
        sector = entity["sector"]
        sectors[sector] = sectors.get(sector, 0) + 1
    
    jurisdictions = {}
    for entity in entities:
        jurisdiction = entity["jurisdiction"]
        jurisdictions[jurisdiction] = jurisdictions.get(jurisdiction, 0) + 1
    
    return {
        "nodes": nodes,
        "edges": edges,
        "metrics": {
            "total_entities": len(entities),
            "total_relationships": len(ownership),
            "unique_sectors": len(sectors),
            "unique_jurisdictions": len(jurisdictions),
            "average_influence_score": round(
                sum(m["influence_score"] for m in entity_metrics.values()) / len(entity_metrics),
                2
            ) if entity_metrics else 0
        },
        "sectors": sectors,
        "jurisdictions": jurisdictions,
        "topEntities": top_entities,
        "insights": raw.get("insights", {}),
        "sidebar": {
            "whyThisMatters": raw.get("insights", {}).get("whyThisMatters", ""),
            "whoControls": raw.get("insights", {}).get("whoControls", "")
        }
    }


def get_graph_data() -> Dict[str, Any]:
    """Load and process mock data"""
    raw = load_mock_data()
    return build_graph_data(raw)
