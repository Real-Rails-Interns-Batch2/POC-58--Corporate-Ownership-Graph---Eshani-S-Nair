'use client';

import { useEffect, useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { GraphData, Entity, Ownership } from '@/types';
import Sidebar from '@/components/Sidebar';
import GraphControls from '@/components/GraphControls';
import { fetchGraphData } from '@/lib/dataAdapter';

const GraphVisualization = dynamic(
  () => import('@/components/GraphVisualization'),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full text-[#38BDF8]">
        Loading graph...
      </div>
    ),
  }
);

export default function Dashboard() {
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<string | null>(null);
  const [jurisdictionFilter, setJurisdictionFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await fetchGraphData();
        // Normalise: guarantee nodes/edges/metrics are always arrays/objects
        const safe: GraphData = {
          ...data,
          nodes: Array.isArray(data.nodes) ? data.nodes : [],
          edges: Array.isArray(data.edges) ? data.edges : [],
          metrics: data.metrics ?? {
            total_entities: 0,
            total_relationships: 0,
            unique_sectors: 0,
            unique_jurisdictions: 0,
            average_influence_score: 0,
          },
          sectors: data.sectors ?? {},
          jurisdictions: data.jurisdictions ?? {},
          topEntities: Array.isArray(data.topEntities) ? data.topEntities : [],
          insights: data.insights ?? { whyThisMatters: '', whoControls: '' },
          sidebar: data.sidebar ?? { whyThisMatters: '', whoControls: '' },
        };
        setGraphData(safe);
        setError(null);
      } catch (err) {
        setError('Failed to load graph data. Please check the backend or refresh.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Filtered graph data — search box + sector/jurisdiction filters all applied here
  const filteredData = useMemo((): GraphData | null => {
    if (!graphData) return null;
    if (!Array.isArray(graphData.nodes) || !Array.isArray(graphData.edges)) return graphData;

    const q = searchQuery.toLowerCase().trim();

    const filteredNodes = graphData.nodes.filter((node: Entity) => {
      const matchesSearch =
        !q ||
        node.label.toLowerCase().includes(q) ||
        node.sector.toLowerCase().includes(q) ||
        node.jurisdiction.toLowerCase().includes(q) ||
        node.data.description.toLowerCase().includes(q);

      const matchesSector = !sectorFilter || node.sector === sectorFilter;
      const matchesJurisdiction =
        !jurisdictionFilter || node.jurisdiction === jurisdictionFilter;

      return matchesSearch && matchesSector && matchesJurisdiction;
    });

    const filteredNodeIds = new Set(filteredNodes.map((n: Entity) => n.id));

    const filteredEdges = graphData.edges.filter(
      (edge: Ownership) =>
        filteredNodeIds.has(edge.source) && filteredNodeIds.has(edge.target)
    );

    return {
      ...graphData,
      nodes: filteredNodes,
      edges: filteredEdges,
      metrics: {
        ...graphData.metrics,
        total_entities: filteredNodes.length,
        total_relationships: filteredEdges.length,
      },
    };
  }, [graphData, searchQuery, sectorFilter, jurisdictionFilter]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    // Clear entity selection when search changes
    setSelectedEntity(null);
  };

  const handleSectorFilter = (sector: string | null) => {
    setSectorFilter(sector);
    setSelectedEntity(null);
  };

  const handleJurisdictionFilter = (jurisdiction: string | null) => {
    setJurisdictionFilter(jurisdiction);
    setSelectedEntity(null);
  };

  const handleDownload = () => {
    if (graphData) {
      const dataStr = JSON.stringify(graphData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'corporate_ownership_graph.json';
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="flex h-screen w-full" style={{ backgroundColor: '#030712' }}>
      {/* Main Visualization Area — 70% */}
      <div className="flex-1 flex flex-col p-4 overflow-hidden">
        <GraphControls
          onSearch={handleSearch}
          searchQuery={searchQuery}
          sectorFilter={sectorFilter}
          jurisdictionFilter={jurisdictionFilter}
          sectors={graphData ? Object.keys(graphData.sectors) : []}
          jurisdictions={graphData ? Object.keys(graphData.jurisdictions) : []}
          onSectorFilter={handleSectorFilter}
          onJurisdictionFilter={handleJurisdictionFilter}
        />

        {loading ? (
          <div className="flex items-center justify-center flex-1">
            <div className="text-[#38BDF8] animate-pulse text-lg">
              Loading ownership graph...
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center flex-1">
            <div className="text-red-400">{error}</div>
          </div>
        ) : filteredData ? (
          <div
            className="flex-1 rounded-lg mt-4 overflow-hidden"
            style={{ backgroundColor: '#0B1117', border: '1px solid #1F2937' }}
          >
            {filteredData.nodes.length === 0 ? (
              <div className="flex items-center justify-center h-full flex-col gap-2">
                <div className="text-[#38BDF8] text-lg">No entities found</div>
                <div className="text-[#6B7280] text-sm">
                  Try adjusting your search or filters
                </div>
              </div>
            ) : (
              <GraphVisualization
                data={filteredData}
                selectedEntity={selectedEntity}
                onSelectEntity={setSelectedEntity}
              />
            )}
          </div>
        ) : null}
      </div>

      {/* Intelligence Sidebar — 30% */}
      {graphData && (
        <Sidebar
          data={filteredData ?? graphData}
          selectedEntity={selectedEntity}
          onDownload={handleDownload}
        />
      )}
    </div>
  );
}
