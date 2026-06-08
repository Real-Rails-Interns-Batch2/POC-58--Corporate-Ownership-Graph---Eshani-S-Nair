'use client';

interface GraphControlsProps {
  onSearch: (query: string) => void;
  searchQuery: string;
  sectorFilter: string | null;
  jurisdictionFilter: string | null;
  sectors: string[];
  jurisdictions: string[];
  onSectorFilter: (sector: string | null) => void;
  onJurisdictionFilter: (jurisdiction: string | null) => void;
}

export default function GraphControls({
  onSearch,
  searchQuery,
  sectorFilter,
  jurisdictionFilter,
  sectors,
  jurisdictions,
  onSectorFilter,
  onJurisdictionFilter,
}: GraphControlsProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* Search Row */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          {/* Search icon */}
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: '#38BDF8' }}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Search entities by name, sector, or jurisdiction..."
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded text-gray-100 focus:outline-none transition-colors"
            style={{
              backgroundColor: '#0B1117',
              border: '1px solid #1F2937',
              color: '#e2e8f0',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#38BDF8')}
            onBlur={(e) => (e.target.style.borderColor = '#1F2937')}
          />
          {/* Clear button */}
          {searchQuery && (
            <button
              onClick={() => onSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Sector Filter Row */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs font-semibold" style={{ color: '#6B7280' }}>
          SECTOR:
        </span>
        <button
          onClick={() => onSectorFilter(null)}
          className="text-xs px-3 py-1 rounded-full transition-all"
          style={{
            backgroundColor: sectorFilter === null ? '#38BDF8' : '#0B1117',
            color: sectorFilter === null ? '#030712' : '#9CA3AF',
            border: '1px solid',
            borderColor: sectorFilter === null ? '#38BDF8' : '#1F2937',
            fontWeight: sectorFilter === null ? 700 : 400,
          }}
        >
          All
        </button>
        {sectors.map((s) => (
          <button
            key={s}
            onClick={() => onSectorFilter(sectorFilter === s ? null : s)}
            className="text-xs px-3 py-1 rounded-full transition-all"
            style={{
              backgroundColor: sectorFilter === s ? '#818CF8' : '#0B1117',
              color: sectorFilter === s ? '#ffffff' : '#9CA3AF',
              border: '1px solid',
              borderColor: sectorFilter === s ? '#818CF8' : '#1F2937',
              fontWeight: sectorFilter === s ? 700 : 400,
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Jurisdiction Filter Row */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs font-semibold" style={{ color: '#6B7280' }}>
          JURISDICTION:
        </span>
        <button
          onClick={() => onJurisdictionFilter(null)}
          className="text-xs px-3 py-1 rounded-full transition-all"
          style={{
            backgroundColor: jurisdictionFilter === null ? '#38BDF8' : '#0B1117',
            color: jurisdictionFilter === null ? '#030712' : '#9CA3AF',
            border: '1px solid',
            borderColor: jurisdictionFilter === null ? '#38BDF8' : '#1F2937',
            fontWeight: jurisdictionFilter === null ? 700 : 400,
          }}
        >
          All
        </button>
        {jurisdictions.map((j) => (
          <button
            key={j}
            onClick={() =>
              onJurisdictionFilter(jurisdictionFilter === j ? null : j)
            }
            className="text-xs px-3 py-1 rounded-full transition-all"
            style={{
              backgroundColor: jurisdictionFilter === j ? '#818CF8' : '#0B1117',
              color: jurisdictionFilter === j ? '#ffffff' : '#9CA3AF',
              border: '1px solid',
              borderColor: jurisdictionFilter === j ? '#818CF8' : '#1F2937',
              fontWeight: jurisdictionFilter === j ? 700 : 400,
            }}
          >
            {j}
          </button>
        ))}
      </div>
    </div>
  );
}
