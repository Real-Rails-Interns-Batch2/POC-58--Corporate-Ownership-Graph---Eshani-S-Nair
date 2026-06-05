import { GraphData } from '@/types';

export async function fetchGraphData(): Promise<GraphData> {
  try {
    const response = await fetch('/api/graph', { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch');
    return response.json();
  } catch (error) {
    console.error('Error fetching graph data:', error);
    const mockData = await import('@/data/mockGraphData').then(m => m.default);
    return mockData;
  }
}
