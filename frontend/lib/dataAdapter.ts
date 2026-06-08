import { GraphData } from '@/types';
import graphData from '@/public/graph-data.json';

/**
 * Returns graph data.
 * Priority: live backend → static JSON file (public/graph-data.json)
 */
export async function fetchGraphData(): Promise<GraphData> {
  // 1. Try the live backend
  try {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
    const response = await fetch(`${backendUrl}/graph-data`, { cache: 'no-store' });
    if (response.ok) return response.json() as Promise<GraphData>;
  } catch {
    // backend not available — fall through to static file
  }

  // 2. Use the static JSON file (public/graph-data.json) — single source of truth
  return graphData as GraphData;
}
