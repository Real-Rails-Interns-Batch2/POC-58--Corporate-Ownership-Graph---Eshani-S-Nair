import { GraphData } from '@/types';
import graphData from '@/public/graph-data.json';

/**
 * Returns graph data.
 * Priority: live backend → Next.js API route → public/graph-data.json (single source of truth)
 */
export async function fetchGraphData(): Promise<GraphData> {
  // 1. Try the Next.js API route (which itself tries the live backend first)
  try {
    const response = await fetch('/api/graph', { cache: 'no-store' });
    if (response.ok) return response.json() as Promise<GraphData>;
  } catch {
    // API route unreachable — fall through to static file
  }

  // 2. Fall back to public/graph-data.json — single source of truth
  return graphData as unknown as GraphData;
}
