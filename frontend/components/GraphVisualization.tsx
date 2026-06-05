'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  MarkerType,
  NodeMouseHandler,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { GraphData, Entity } from '@/types';

interface GraphVisualizationProps {
  data: GraphData;
  selectedEntity: string | null;
  onSelectEntity: (entityId: string | null) => void;
}

const SECTOR_COLORS: Record<string, string> = {
  // type keys (from EntityType)
  technology: '#38BDF8',
  energy: '#F59E0B',
  finance: '#10B981',
  conglomerate: '#818CF8',
  food_beverage: '#F472B6',
  luxury_goods: '#A78BFA',
  automotive: '#FB923C',
  // sector label keys (human-readable from mock data)
  Technology: '#38BDF8',
  Energy: '#F59E0B',
  Finance: '#10B981',
  Diversified: '#818CF8',
  'Consumer Goods': '#F472B6',
  'Luxury Goods': '#A78BFA',
  Automotive: '#FB923C',
};

function getSectorColor(type: string, sector?: string): string {
  return (
    SECTOR_COLORS[sector ?? ''] ??
    SECTOR_COLORS[type] ??
    '#6B7280'
  );
}

function buildCircleLayout(
  nodes: Entity[]
): Record<string, { x: number; y: number }> {
  const count = nodes.length;
  const positions: Record<string, { x: number; y: number }> = {};
  if (count === 0) return positions;
  if (count === 1) {
    positions[nodes[0].id] = { x: 400, y: 280 };
    return positions;
  }
  const radius = Math.max(160, Math.min(300, count * 50));
  nodes.forEach((node, i) => {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2;
    positions[node.id] = {
      x: 420 + radius * Math.cos(angle),
      y: 290 + radius * Math.sin(angle),
    };
  });
  return positions;
}

function buildNodes(
  entities: Entity[],
  selectedId: string | null,
  positions: Record<string, { x: number; y: number }>
): Node[] {
  return entities.map((entity) => {
    const color = getSectorColor(entity.type, entity.sector);
    const isSelected = entity.id === selectedId;
    return {
      id: entity.id,
      position: positions[entity.id] ?? { x: 0, y: 0 },
      data: {
        label: (
          <div style={{ textAlign: 'center', lineHeight: 1.4 }}>
            <div
              style={{ fontWeight: 700, fontSize: 11, color: '#e2e8f0' }}
            >
              {entity.label}
            </div>
            <div
              style={{
                fontSize: 9,
                color,
                marginTop: 2,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              {entity.sector}
            </div>
            <div style={{ fontSize: 9, color: '#6B7280', marginTop: 1 }}>
              {entity.jurisdiction}
            </div>
          </div>
        ),
      },
      style: {
        background: '#0B1117',
        border: `2px solid ${isSelected ? '#38BDF8' : color}`,
        borderRadius: 8,
        padding: '8px 12px',
        minWidth: 115,
        boxShadow: isSelected
          ? '0 0 18px #38BDF855'
          : `0 0 8px ${color}33`,
        cursor: 'pointer',
      },
    };
  });
}

function buildEdges(
  ownerships: GraphData['edges'],
  selectedId: string | null
): Edge[] {
  return ownerships.map((edge) => {
    const isHighlighted =
      selectedId === edge.source || selectedId === edge.target;
    return {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      label: edge.data.label,
      labelStyle: { fill: '#9CA3AF', fontSize: 10 },
      labelBgStyle: { fill: '#030712', fillOpacity: 0.85 },
      labelBgPadding: [4, 2] as [number, number],
      style: {
        stroke: isHighlighted ? '#38BDF8' : '#1F2937',
        strokeWidth: isHighlighted ? 2 : 1.5,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: isHighlighted ? '#38BDF8' : '#1F2937',
        width: 16,
        height: 16,
      },
      animated: isHighlighted,
    };
  });
}

export default function GraphVisualization({
  data,
  selectedEntity,
  onSelectEntity,
}: GraphVisualizationProps) {
  const [hoveredEntity, setHoveredEntity] = useState<Entity | null>(null);

  // Recompute positions whenever the node list changes
  const positions = useMemo(
    () => buildCircleLayout(data.nodes),
    [data.nodes]
  );

  // Build derived node/edge arrays
  const derivedNodes = useMemo(
    () => buildNodes(data.nodes, selectedEntity, positions),
    [data.nodes, selectedEntity, positions]
  );
  const derivedEdges = useMemo(
    () => buildEdges(data.edges, selectedEntity),
    [data.edges, selectedEntity]
  );

  // useNodesState / useEdgesState for ReactFlow internal dragging etc.
  const [nodes, setNodes, onNodesChange] = useNodesState(derivedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(derivedEdges);

  // *** KEY FIX: sync whenever derived values change (filter / selection) ***
  useEffect(() => {
    setNodes(derivedNodes);
  }, [derivedNodes, setNodes]);

  useEffect(() => {
    setEdges(derivedEdges);
  }, [derivedEdges, setEdges]);

  const onNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      onSelectEntity(node.id === selectedEntity ? null : node.id);
    },
    [selectedEntity, onSelectEntity]
  );

  const onNodeMouseEnter: NodeMouseHandler = useCallback(
    (_event, node) => {
      const entity = data.nodes.find((n) => n.id === node.id);
      if (entity) setHoveredEntity(entity);
    },
    [data.nodes]
  );

  const onNodeMouseLeave = useCallback(() => setHoveredEntity(null), []);

  const onPaneClick = useCallback(
    () => onSelectEntity(null),
    [onSelectEntity]
  );

  const selectedEntityData = selectedEntity
    ? data.nodes.find((n) => n.id === selectedEntity)
    : null;

  return (
    <div
      className="w-full h-full relative"
      style={{ backgroundColor: '#030712' }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onNodeMouseEnter={onNodeMouseEnter}
        onNodeMouseLeave={onNodeMouseLeave}
        onPaneClick={onPaneClick}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        attributionPosition="bottom-left"
        minZoom={0.3}
        maxZoom={2.5}
      >
        <Controls
          style={{
            background: '#0B1117',
            border: '1px solid #1F2937',
            borderRadius: 6,
          }}
        />
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="#1F293744"
        />

        {/* Entity / relationship counter */}
        <Panel position="top-left">
          <div
            style={{
              background: 'rgba(11,17,23,0.92)',
              border: '1px solid #1F2937',
              borderRadius: 6,
              padding: '6px 12px',
              fontSize: 11,
              color: '#9CA3AF',
              userSelect: 'none',
            }}
          >
            <span style={{ color: '#38BDF8', fontWeight: 700 }}>
              {data.nodes.length}
            </span>{' '}
            entities &nbsp;·&nbsp;{' '}
            <span style={{ color: '#38BDF8', fontWeight: 700 }}>
              {data.edges.length}
            </span>{' '}
            relationships
          </div>
        </Panel>

        {/* Hover tooltip */}
        {hoveredEntity && !selectedEntity && (
          <Panel position="top-right">
            <div
              style={{
                background: 'rgba(11,17,23,0.97)',
                border: `1px solid ${getSectorColor(
                  hoveredEntity.type,
                  hoveredEntity.sector
                )}`,
                borderRadius: 8,
                padding: '10px 14px',
                minWidth: 210,
                maxWidth: 270,
              }}
            >
              <div
                style={{
                  color: '#38BDF8',
                  fontWeight: 700,
                  fontSize: 13,
                  marginBottom: 6,
                }}
              >
                {hoveredEntity.label}
              </div>
              <div
                style={{ color: '#9CA3AF', fontSize: 11, lineHeight: 1.7 }}
              >
                <div>
                  <span style={{ color: '#6B7280' }}>Sector: </span>
                  {hoveredEntity.sector}
                </div>
                <div>
                  <span style={{ color: '#6B7280' }}>HQ: </span>
                  {hoveredEntity.data.headquarters}
                </div>
                <div>
                  <span style={{ color: '#6B7280' }}>Founded: </span>
                  {hoveredEntity.data.founded}
                </div>
                <div>
                  <span style={{ color: '#6B7280' }}>Influence: </span>
                  <span style={{ color: '#818CF8', fontWeight: 700 }}>
                    {hoveredEntity.data.influence_score}
                  </span>
                </div>
                <div>
                  <span style={{ color: '#6B7280' }}>Connections: </span>
                  {hoveredEntity.data.incoming_relationships +
                    hoveredEntity.data.outgoing_relationships}
                </div>
              </div>
              <div
                style={{
                  color: '#6B7280',
                  fontSize: 10,
                  marginTop: 6,
                  fontStyle: 'italic',
                  lineHeight: 1.5,
                }}
              >
                {hoveredEntity.data.description}
              </div>
            </div>
          </Panel>
        )}

        {/* Selected entity detail panel */}
        {selectedEntityData && (
          <Panel position="bottom-right">
            <div
              style={{
                background: 'rgba(11,17,23,0.98)',
                border: '1px solid #38BDF8',
                borderRadius: 8,
                padding: '12px 16px',
                minWidth: 230,
                boxShadow: '0 0 20px #38BDF820',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: 8,
                }}
              >
                <div
                  style={{
                    color: '#38BDF8',
                    fontWeight: 700,
                    fontSize: 12,
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase',
                  }}
                >
                  Selected Entity
                </div>
                <button
                  onClick={() => onSelectEntity(null)}
                  style={{
                    color: '#6B7280',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 14,
                    lineHeight: 1,
                    padding: 0,
                  }}
                  title="Dismiss"
                >
                  ✕
                </button>
              </div>
              <div
                style={{
                  color: '#e2e8f0',
                  fontWeight: 700,
                  fontSize: 13,
                  marginBottom: 6,
                }}
              >
                {selectedEntityData.label}
              </div>
              <div
                style={{
                  color: '#9CA3AF',
                  fontSize: 11,
                  lineHeight: 1.8,
                }}
              >
                <div>
                  <span style={{ color: '#6B7280' }}>Type: </span>
                  {selectedEntityData.type}
                </div>
                <div>
                  <span style={{ color: '#6B7280' }}>HQ: </span>
                  {selectedEntityData.data.headquarters}
                </div>
                <div>
                  <span style={{ color: '#6B7280' }}>Outgoing links: </span>
                  {selectedEntityData.data.outgoing_relationships}
                </div>
                <div>
                  <span style={{ color: '#6B7280' }}>Incoming links: </span>
                  {selectedEntityData.data.incoming_relationships}
                </div>
                <div>
                  <span style={{ color: '#6B7280' }}>Influence score: </span>
                  <span style={{ color: '#818CF8', fontWeight: 700 }}>
                    {selectedEntityData.data.influence_score}
                  </span>
                </div>
                <div>
                  <span style={{ color: '#6B7280' }}>Total ownership: </span>
                  {selectedEntityData.data.total_ownership_percent}%
                </div>
              </div>
            </div>
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}
