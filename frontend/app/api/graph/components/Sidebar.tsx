'use client';

import { GraphData } from '@/types';

interface SidebarProps {
  data: GraphData;
  selectedEntity: string | null;
  onDownload: () => void;
}

export default function Sidebar({
  data,
  selectedEntity,
  onDownload,
}: SidebarProps) {
  const selectedEntityData = selectedEntity
    ? data.nodes.find(n => n.id === selectedEntity)
    : null;

  return (
    <div className="overflow-y-auto flex flex-col" style={{ width: '30%', backgroundColor: '#0B1117', borderLeft: '1px solid #1F2937' }}>
      {/* Section A: Title & High-level Metric */}
      <div style={{ borderBottom: '1px solid #1F2937' }} className="p-4">
        <h2 className="text-xl font-semibold mb-2" style={{ color: '#38BDF8' }}>Corporate Ownership Graph</h2>
        <p className="text-sm" style={{ color: '#9CA3AF' }}>Governance & Trust Intelligence</p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div style={{ backgroundColor: 'rgba(11, 17, 23, 0.8)', border: '1px solid #1F2937', borderRadius: '0.5rem' }} className="p-2">
            <div style={{ color: '#9CA3AF' }}>Entities</div>
            <div className="text-lg font-bold" style={{ color: '#38BDF8' }}>{data.metrics.total_entities}</div>
          </div>
          <div style={{ backgroundColor: 'rgba(11, 17, 23, 0.8)', border: '1px solid #1F2937', borderRadius: '0.5rem' }} className="p-2">
            <div style={{ color: '#9CA3AF' }}>Links</div>
            <div className="text-lg font-bold" style={{ color: '#38BDF8' }}>{data.metrics.total_relationships}</div>
          </div>
        </div>
      </div>

      {/* Section B: Why This Matters */}
      <div style={{ borderBottom: '1px solid #1F2937' }} className="p-4">
        <h3 className="text-sm font-semibold mb-2" style={{ color: '#818CF8' }}>Why This Matters</h3>
        <p className="text-xs leading-relaxed" style={{ color: '#9CA3AF' }}>
          {data.sidebar.whyThisMatters}
        </p>
      </div>

      {/* Section C: Who Controls */}
      <div style={{ borderBottom: '1px solid #1F2937' }} className="p-4">
        <h3 className="text-sm font-semibold mb-2" style={{ color: '#818CF8' }}>Who Controls the Rail</h3>
        <p className="text-xs leading-relaxed" style={{ color: '#9CA3AF' }}>
          {data.sidebar.whoControls}
        </p>
      </div>

      {/* Section D: Selected Entity Details & Filters */}
      <div style={{ borderBottom: '1px solid #1F2937' }} className="p-4">
        <h3 className="text-sm font-semibold mb-3" style={{ color: '#38BDF8' }}>Top Entities</h3>
        <div className="space-y-2">
          {data.topEntities.map((entity, idx) => (
            <div
              key={idx}
              style={{ backgroundColor: 'rgba(11, 17, 23, 0.8)', border: '1px solid #1F2937', borderRadius: '0.5rem' }}
              className="p-2 cursor-pointer hover:border-[#38BDF8] transition-all"
              onClick={() => {/* Select entity */}}
            >
              <div className="text-xs font-semibold text-gray-100">{entity.name}</div>
              <div className="text-xs mt-1" style={{ color: '#9CA3AF' }}>
                {entity.sector} • {entity.jurisdiction}
              </div>
              <div className="text-xs mt-1" style={{ color: '#38BDF8' }}>
                Influence: {entity.influence_score} • Links: {entity.relationships}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section E: Filters */}
      <div style={{ borderBottom: '1px solid #1F2937' }} className="p-4">
        <div className="mb-3">
          <h4 className="text-xs font-semibold mb-2" style={{ color: '#9CA3AF' }}>Sectors</h4>
          <div className="flex flex-wrap gap-1">
            {Object.entries(data.sectors).map(([sector, count]) => (
              <div
                key={sector}
                style={{ backgroundColor: '#030712', border: '1px solid #1F2937', borderRadius: '0.25rem' }}
                className="text-xs px-2 py-1 cursor-pointer hover:border-[#38BDF8] transition-all"
              >
                {sector} ({count})
              </div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-xs font-semibold mb-2" style={{ color: '#9CA3AF' }}>Jurisdictions</h4>
          <div className="flex flex-wrap gap-1">
            {Object.entries(data.jurisdictions).slice(0, 8).map(([jurisdiction, count]) => (
              <div
                key={jurisdiction}
                style={{ backgroundColor: '#030712', border: '1px solid #1F2937', borderRadius: '0.25rem' }}
                className="text-xs px-2 py-1 cursor-pointer hover:border-[#38BDF8] transition-all"
              >
                {jurisdiction} ({count})
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Download Section */}
      <div style={{ borderTop: '1px solid #1F2937' }} className="p-4 mt-auto">
        <button
          onClick={onDownload}
          className="w-full py-2 px-4 font-semibold rounded hover:shadow-lg transition-all"
          style={{ backgroundColor: '#38BDF8', color: '#030712' }}
        >
          Download Snapshot
        </button>
        <div className="text-xs text-center mt-2" style={{ color: '#6B7280' }}>
          Export the complete ownership graph as JSON
        </div>
      </div>
    </div>
  );
}
