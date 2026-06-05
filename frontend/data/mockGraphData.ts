import { GraphData } from '@/types';

const mockGraphData: GraphData = {
  nodes: [
    {
      id: "entity_1",
      label: "Berkshire Hathaway",
      type: "conglomerate",
      jurisdiction: "US",
      sector: "Diversified",
      data: {
        name: "Berkshire Hathaway",
        type: "conglomerate",
        sector: "Diversified",
        headquarters: "Omaha, Nebraska",
        founded: 1956,
        description: "Multi-sector holding company with diverse investments",
        incoming_relationships: 0,
        outgoing_relationships: 3,
        total_ownership_percent: 16.0,
        influence_score: 3.0
      }
    },
    {
      id: "entity_2",
      label: "Apple Inc.",
      type: "technology",
      jurisdiction: "US",
      sector: "Technology",
      data: {
        name: "Apple Inc.",
        type: "technology",
        sector: "Technology",
        headquarters: "Cupertino, California",
        founded: 1976,
        description: "Consumer electronics and software company",
        incoming_relationships: 2,
        outgoing_relationships: 0,
        total_ownership_percent: 0,
        influence_score: 0.4
      }
    },
    {
      id: "entity_3",
      label: "Alphabet Inc.",
      type: "technology",
      jurisdiction: "US",
      sector: "Technology",
      data: {
        name: "Alphabet Inc.",
        type: "technology",
        sector: "Technology",
        headquarters: "Mountain View, California",
        founded: 2015,
        description: "Holding company for Google and other tech ventures",
        incoming_relationships: 0,
        outgoing_relationships: 1,
        total_ownership_percent: 0.01,
        influence_score: 0.2
      }
    },
    {
      id: "entity_4",
      label: "Nestlé SA",
      type: "food_beverage",
      jurisdiction: "CH",
      sector: "Consumer Goods",
      data: {
        name: "Nestlé SA",
        type: "food_beverage",
        sector: "Consumer Goods",
        headquarters: "Vevey, Switzerland",
        founded: 1866,
        description: "Global food and beverage multinational",
        incoming_relationships: 1,
        outgoing_relationships: 0,
        total_ownership_percent: 0,
        influence_score: 0.2
      }
    },
    {
      id: "entity_5",
      label: "Shell Global",
      type: "energy",
      jurisdiction: "NL",
      sector: "Energy",
      data: {
        name: "Shell Global",
        type: "energy",
        sector: "Energy",
        headquarters: "The Hague, Netherlands",
        founded: 1907,
        description: "Oil and gas energy corporation",
        incoming_relationships: 0,
        outgoing_relationships: 0,
        total_ownership_percent: 0,
        influence_score: 0
      }
    }
  ],
  edges: [
    {
      id: "own_1",
      source: "entity_1",
      target: "entity_2",
      data: {
        ownership_percent: 5.4,
        type: "equity_stake",
        acquired: 2016,
        label: "5.4%"
      }
    },
    {
      id: "own_2",
      source: "entity_1",
      target: "entity_4",
      data: {
        ownership_percent: 3.2,
        type: "equity_stake",
        acquired: 2018,
        label: "3.2%"
      }
    },
    {
      id: "own_3",
      source: "entity_3",
      target: "entity_2",
      data: {
        ownership_percent: 0.01,
        type: "minor_stake",
        acquired: 2020,
        label: "0.01%"
      }
    }
  ],
  metrics: {
    total_entities: 5,
    total_relationships: 3,
    unique_sectors: 3,
    unique_jurisdictions: 3,
    average_influence_score: 0.76
  },
  sectors: {
    "Technology": 2,
    "Diversified": 1,
    "Consumer Goods": 1,
    "Energy": 1
  },
  jurisdictions: {
    "US": 3,
    "CH": 1,
    "NL": 1
  },
  topEntities: [
    {
      name: "Berkshire Hathaway",
      sector: "Diversified",
      jurisdiction: "US",
      influence_score: 3.0,
      relationships: 3
    },
    {
      name: "Apple Inc.",
      sector: "Technology",
      jurisdiction: "US",
      influence_score: 0.4,
      relationships: 2
    },
    {
      name: "Alphabet Inc.",
      sector: "Technology",
      jurisdiction: "US",
      influence_score: 0.2,
      relationships: 1
    }
  ],
  insights: {
    whyThisMatters: "Corporate ownership networks reveal the hidden architecture of global control. Understanding who owns whom—and through which intermediaries—exposes the concentration of economic power and the interlock between supposedly independent entities.",
    whoControls: "A small group of institutional investors and founding families control vast networks of subsidiaries and equity stakes. These hidden ownership ties create dependencies, shared interests, and potential conflicts of interest that shape market behavior and regulatory outcomes."
  },
  sidebar: {
    whyThisMatters: "Corporate ownership networks reveal the hidden architecture of global control. Understanding who owns whom—and through which intermediaries—exposes the concentration of economic power and the interlock between supposedly independent entities.",
    whoControls: "A small group of institutional investors and founding families control vast networks of subsidiaries and equity stakes. These hidden ownership ties create dependencies, shared interests, and potential conflicts of interest that shape market behavior and regulatory outcomes."
  }
};

export default mockGraphData;
