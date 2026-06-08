import { NextResponse } from 'next/server';
import graphData from '@/public/graph-data.json';
import { GraphData } from '@/types';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

export async function GET() {
  // 1. Try live backend
  try {
    const response = await fetch(`${BACKEND_URL}/graph-data`, { cache: 'no-store' });
    if (response.ok) {
      const data = await response.json();
      return NextResponse.json(data);
    }
  } catch {
    // backend not available — fall through to static JSON file
  }

  // 2. Serve data directly from public/graph-data.json — single source of truth
  return NextResponse.json(graphData as GraphData);
}
