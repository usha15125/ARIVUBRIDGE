import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { KNOWLEDGE_GRAPH_TRANSLATIONS } from '../../i18n/knowledgeGraphTranslations'
import type {
  EnrichedGraphNode,
  KnowledgeGraphEdge,
} from '../../types/knowledgeGraph'
import type { LgfConceptStatus } from '../../types/lgf'

interface KnowledgeGraphCanvasProps {
  viewBoxWidth: number
  viewBoxHeight: number
  nodes: EnrichedGraphNode[]
  edges: KnowledgeGraphEdge[]
  selectedNodeId: string | null
  zoom: number
  pan: { x: number; y: number }
  onPanChange: (next: { x: number; y: number }) => void
  onSelectNode: (nodeId: string) => void
}

const NODE_W = 192
const NODE_H = 78

const STATUS_STYLE: Record<
  LgfConceptStatus,
  { fill: string; stroke: string; dot: string; text: string }
> = {
  strong_evidence: {
    fill: '#ecfeff',
    stroke: '#0891b2',
    dot: '#06b6d4',
    text: '#0e7490',
  },
  developing: {
    fill: '#eff6ff',
    stroke: '#3b82f6',
    dot: '#2563eb',
    text: '#1d4ed8',
  },
  needs_more_practice: {
    fill: '#f5f3ff',
    stroke: '#7c3aed',
    dot: '#7c3aed',
    text: '#6d28d9',
  },
  not_assessed: {
    fill: '#f8fafc',
    stroke: '#94a3b8',
    dot: '#64748b',
    text: '#475569',
  },
}

function truncateLabel(text: string, maxChars = 25): string {
  if (text.length <= maxChars) return text
  return `${text.slice(0, maxChars - 1)}…`
}

export function KnowledgeGraphCanvas({
  viewBoxWidth,
  viewBoxHeight,
  nodes,
  edges,
  selectedNodeId,
  zoom,
  pan,
  onPanChange,
  onSelectNode,
}: KnowledgeGraphCanvasProps) {
  const { language } = useLanguage()
  const kt = KNOWLEDGE_GRAPH_TRANSLATIONS[language]
  const dragOriginRef = useRef<{ x: number; y: number; startPanX: number; startPanY: number } | null>(null)
  const [dragging, setDragging] = useState(false)

  const nodeMap = new Map(nodes.map((node) => [node.id, node]))

  const directPrereqIds = new Set(
    selectedNodeId
      ? edges.filter((e) => e.targetId === selectedNodeId).map((e) => e.sourceId)
      : [],
  )
  const directDependentIds = new Set(
    selectedNodeId
      ? edges.filter((e) => e.sourceId === selectedNodeId).map((e) => e.targetId)
      : [],
  )

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    if (target.closest('[data-graph-node="true"]')) return
    dragOriginRef.current = {
      x: event.clientX,
      y: event.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
    }
    setDragging(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragOriginRef.current) return
    const dx = event.clientX - dragOriginRef.current.x
    const dy = event.clientY - dragOriginRef.current.y
    onPanChange({
      x: dragOriginRef.current.startPanX + dx,
      y: dragOriginRef.current.startPanY + dy,
    })
  }

  const handlePointerUp = () => {
    dragOriginRef.current = null
    setDragging(false)
  }

  const handleNodeKeyDown = (
    event: KeyboardEvent<SVGGElement>,
    nodeId: string,
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelectNode(nodeId)
    }
  }

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[var(--shadow-card)] select-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      role="region"
      aria-label={kt.canvas.regionLabel}
      style={{
        backgroundImage:
          'radial-gradient(circle, rgba(148, 163, 184, 0.25) 1px, transparent 1px)',
        backgroundSize: '22px 22px',
      }}
    >
      <div className="overflow-x-auto">
        <div
          className="min-w-[680px] transition-transform duration-150"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <svg
            viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
            className="h-auto w-full"
          >
            <defs>
              <marker
                id="kg-arrow-default"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#94a3b8" />
              </marker>
              <marker
                id="kg-arrow-prereq"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#7c3aed" />
              </marker>
              <marker
                id="kg-arrow-dependent"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#06b6d4" />
              </marker>
            </defs>

            {/* Directed Prerequisite -> Dependent Edges */}
            {edges.map((edge) => {
              const source = nodeMap.get(edge.sourceId)
              const target = nodeMap.get(edge.targetId)
              if (!source || !target) return null

              const startX = source.x + NODE_W / 2
              const startY = source.y
              const endX = target.x - NODE_W / 2
              const endY = target.y
              const controlOffset = Math.max(48, Math.abs(endX - startX) * 0.45)

              const isPrereqEdge =
                selectedNodeId !== null && edge.targetId === selectedNodeId
              const isDependentEdge =
                selectedNodeId !== null && edge.sourceId === selectedNodeId
              const dimmed =
                selectedNodeId !== null && !isPrereqEdge && !isDependentEdge

              const stroke = isPrereqEdge
                ? '#7c3aed'
                : isDependentEdge
                  ? '#06b6d4'
                  : '#94a3b8'
              const marker = isPrereqEdge
                ? 'url(#kg-arrow-prereq)'
                : isDependentEdge
                  ? 'url(#kg-arrow-dependent)'
                  : 'url(#kg-arrow-default)'

              return (
                <path
                  key={edge.id}
                  d={`M ${startX} ${startY} C ${startX + controlOffset} ${startY}, ${endX - controlOffset} ${endY}, ${endX} ${endY}`}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={isPrereqEdge || isDependentEdge ? 2.6 : 1.7}
                  strokeOpacity={dimmed ? 0.25 : 0.95}
                  markerEnd={marker}
                >
                  <title>{edge.rationale[language]}</title>
                </path>
              )
            })}

            {/* Concept Nodes */}
            {nodes.map((node) => {
              const style = STATUS_STYLE[node.status]
              const isSelected = node.id === selectedNodeId
              const isPrereq = directPrereqIds.has(node.id)
              const isDependent = directDependentIds.has(node.id)
              const dimmed =
                selectedNodeId !== null &&
                !isSelected &&
                !isPrereq &&
                !isDependent

              const strokeColor = isSelected
                ? '#2563eb'
                : isPrereq
                  ? '#7c3aed'
                  : isDependent
                    ? '#06b6d4'
                    : style.stroke

              const metaText =
                node.status === 'not_assessed'
                  ? kt.canvas.notAssessedShort
                  : node.totalAttempts === 1
                    ? kt.canvas.insufficientShort
                    : `${node.totalAttempts} ${kt.canvas.attemptsShort} · ${node.accuracyPercent}%`

              return (
                <g
                  key={node.id}
                  data-graph-node="true"
                  transform={`translate(${node.x - NODE_W / 2}, ${node.y - NODE_H / 2})`}
                  onClick={() => onSelectNode(node.id)}
                  onKeyDown={(e) => handleNodeKeyDown(e, node.id)}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`${node.label[language]} — ${kt.legend.statuses[node.status]}`}
                  className="cursor-pointer outline-none"
                  style={{ opacity: dimmed ? 0.35 : 1, transition: 'opacity 180ms ease' }}
                >
                  <rect
                    width={NODE_W}
                    height={NODE_H}
                    rx="12"
                    fill={isSelected ? '#ffffff' : style.fill}
                    stroke={strokeColor}
                    strokeWidth={isSelected ? 3 : isPrereq || isDependent ? 2.4 : 1.6}
                    strokeDasharray={node.isCrossSubjectReference ? '5 3' : undefined}
                  />

                  {/* Status dot */}
                  <circle cx="16" cy="20" r="4.5" fill={style.dot} />

                  {/* Status short label */}
                  <text
                    x="28"
                    y="23"
                    fontSize="10"
                    fontWeight="600"
                    fill={style.text}
                  >
                    {truncateLabel(kt.legend.statuses[node.status], 22)}
                  </text>

                  {/* Concept label */}
                  <text
                    x="14"
                    y="45"
                    fontSize="12.5"
                    fontWeight="700"
                    fill="#0b1f3a"
                  >
                    {truncateLabel(node.label[language], 24)}
                  </text>

                  {/* Attempts / cross-subject metadata */}
                  <text
                    x="14"
                    y="64"
                    fontSize="10.5"
                    fontWeight="500"
                    fill="#475569"
                  >
                    {node.isCrossSubjectReference
                      ? `${kt.canvas.crossSubjectTag} · ${metaText}`
                      : metaText}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>
    </div>
  )
}
