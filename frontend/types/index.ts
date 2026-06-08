export type EntityType = "technology" | "energy" | "finance" | "conglomerate" | "food_beverage" | "luxury_goods" | "automotive";

export interface Entity {
  id: string;
  label: string;
  type: EntityType;
  jurisdiction: string;
  sector: string;
  data: {
    name: string;
    type: EntityType;
    sector: string;
    headquarters: string;
    founded: number;
    description: string;
    incoming_relationships: number;
    outgoing_relationships: number;
    total_ownership_percent: number;
    influence_score: number;
  };
}

export interface Ownership {
  id: string;
  source: string;
  target: string;
  data: {
    ownership_percent: number;
    type: string;
    acquired: number;
    label: string;
  };
}

export interface GraphData {
  nodes: Entity[];
  edges: Ownership[];
  metrics: {
    total_entities: number;
    total_relationships: number;
    unique_sectors: number;
    unique_jurisdictions: number;
    average_influence_score: number;
  };
  sectors: Record<string, number>;
  jurisdictions: Record<string, number>;
  topEntities: Array<{
    name: string;
    sector: string;
    jurisdiction: string;
    influence_score: number;
    relationships: number;
  }>;
  insights: {
    whyThisMatters: string;
    whoControls: string;
  };
  sidebar: {
    whyThisMatters: string;
    whoControls: string;
  };
}

export interface SearchResult {
  id: string;
  label: string;
  sector: string;
  jurisdiction: string;
}
