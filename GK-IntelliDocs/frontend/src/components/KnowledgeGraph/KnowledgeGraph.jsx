import { useEffect, useRef, useState } from 'react'
import { ZoomIn, ZoomOut, RefreshCw } from 'lucide-react'

const NODE_COLORS = {
  person: { bg: '#dbeafe', border: '#93c5fd', text: '#1d4ed8' },
  organization: { bg: '#f3e8ff', border: '#c4b5fd', text: '#7c3aed' },
  location: { bg: '#d1fae5', border: '#6ee7b7', text: '#065f46' },
  date: { bg: '#fef3c7', border: '#fcd34d', text: '#92400e' },
  amount: { bg: '#fee2e2', border: '#fca5a5', text: '#991b1b' },
  concept: { bg: '#e0f2fe', border: '#7dd3fc', text: '#0369a1' },
  default: { bg: '#f1f5f9', border: '#94a3b8', text: '#475569' },
}

function simpleLayout(nodes, edges) {
  const n = nodes.length
  const cx = 600, cy = 350
  const r = Math.min(250, 40 * n)
  return nodes.map((node, i) => ({
    ...node,
    x: cx + r * Math.cos((2 * Math.PI * i) / n),
    y: cy + r * Math.sin((2 * Math.PI * i) / n),
  }))
}

export default function KnowledgeGraph({ data }) {
  const svgRef = useRef(null)
  const [positioned, setPositioned] = useState([])
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(null)
  const [panStart, setPanStart] = useState(null)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (!data?.nodes?.length) return
    setPositioned(simpleLayout(data.nodes || [], data.edges || []))
  }, [data])

  if (!data?.nodes?.length) return (
    <div className="flex items-center justify-center h-full text-slate-400">
      <div className="text-center">
        <div className="text-4xl mb-3">🕸️</div>
        <p className="font-medium">No knowledge graph data available</p>
        <p className="text-sm mt-1">This document may not have enough entities to build a graph.</p>
      </div>
    </div>
  )

  const getNode = (id) => positioned.find(n => n.id === id)

  const handleMouseDown = (e, nodeId) => {
    e.stopPropagation()
    setDragging(nodeId)
    setSelected(nodeId)
  }

  const handleMouseMove = (e) => {
    if (dragging) {
      const svg = svgRef.current.getBoundingClientRect()
      const x = (e.clientX - svg.left - offset.x) / scale
      const y = (e.clientY - svg.top - offset.y) / scale
      setPositioned(p => p.map(n => n.id === dragging ? { ...n, x, y } : n))
    } else if (panStart) {
      setOffset({ x: e.clientX - panStart.x, y: e.clientY - panStart.y })
    }
  }

  const handleSvgMouseDown = (e) => {
    if (!dragging) setPanStart({ x: e.clientX - offset.x, y: e.clientY - offset.y })
  }

  const handleMouseUp = () => { setDragging(null); setPanStart(null) }

  return (
    <div className="relative h-full bg-slate-50 dark:bg-slate-900/50 overflow-hidden">
      {/* Controls */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button onClick={() => setScale(s => Math.min(s + 0.2, 3))}
          className="btn-secondary p-2"><ZoomIn className="w-4 h-4" /></button>
        <button onClick={() => setScale(s => Math.max(s - 0.2, 0.3))}
          className="btn-secondary p-2"><ZoomOut className="w-4 h-4" /></button>
        <button onClick={() => { setScale(1); setOffset({ x: 0, y: 0 }) }}
          className="btn-secondary p-2"><RefreshCw className="w-4 h-4" /></button>
      </div>

      {/* Legend */}
      <div className="absolute top-4 left-4 z-10 card p-3">
        <p className="text-xs font-semibold text-slate-500 mb-2">Entity types</p>
        <div className="space-y-1">
          {Object.entries(NODE_COLORS).filter(([k]) => k !== 'default').map(([type, colors]) => (
            <div key={type} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full border" style={{ background: colors.bg, borderColor: colors.border }} />
              <span className="text-xs text-slate-500 capitalize">{type}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Selected node info */}
      {selected && (
        <div className="absolute bottom-4 left-4 z-10 card p-3 max-w-xs">
          {(() => {
            const node = positioned.find(n => n.id === selected)
            if (!node) return null
            const colors = NODE_COLORS[node.type] || NODE_COLORS.default
            return (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full border" style={{ background: colors.bg, borderColor: colors.border }} />
                  <span className="text-xs font-semibold text-slate-500 capitalize">{node.type}</span>
                </div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{node.label}</p>
                <div className="mt-2 space-y-1">
                  {(data.edges || []).filter(e => e.source === selected || e.target === selected).map((edge, i) => {
                    const other = getNode(edge.source === selected ? edge.target : edge.source)
                    if (!other) return null
                    return (
                      <p key={i} className="text-xs text-slate-400">
                        {edge.source === selected ? '→' : '←'} <span className="text-slate-600 dark:text-slate-300">{other.label}</span>
                        <span className="ml-1 text-slate-400">({edge.relationship})</span>
                      </p>
                    )
                  })}
                </div>
              </>
            )
          })()}
        </div>
      )}

      <svg
        ref={svgRef}
        width="100%" height="100%"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onMouseDown={handleSvgMouseDown}
        style={{ cursor: panStart ? 'grabbing' : 'grab' }}>
        <g transform={`translate(${offset.x},${offset.y}) scale(${scale})`}>
          {/* Edges */}
          {(data.edges || []).map((edge, i) => {
            const src = getNode(edge.source)
            const tgt = getNode(edge.target)
            if (!src || !tgt) return null
            const mx = (src.x + tgt.x) / 2
            const my = (src.y + tgt.y) / 2
            return (
              <g key={i}>
                <line x1={src.x} y1={src.y} x2={tgt.x} y2={tgt.y}
                  stroke="#cbd5e1" strokeWidth="1.5" strokeOpacity="0.7" />
                <text x={mx} y={my - 4} textAnchor="middle" fontSize="9"
                  fill="#94a3b8" fontFamily="Sora, sans-serif">
                  {edge.relationship?.slice(0, 20)}
                </text>
              </g>
            )
          })}

          {/* Nodes */}
          {positioned.map((node) => {
            const colors = NODE_COLORS[node.type] || NODE_COLORS.default
            const isSelected = selected === node.id
            const label = node.label?.slice(0, 18) + (node.label?.length > 18 ? '…' : '')
            return (
              <g key={node.id} onMouseDown={(e) => handleMouseDown(e, node.id)}
                style={{ cursor: 'grab' }} onClick={() => setSelected(node.id)}>
                <circle cx={node.x} cy={node.y} r={isSelected ? 34 : 28}
                  fill={colors.bg} stroke={isSelected ? colors.border : colors.border}
                  strokeWidth={isSelected ? 3 : 1.5}
                  filter={isSelected ? 'drop-shadow(0 0 8px rgba(99,102,241,0.4))' : undefined} />
                <text x={node.x} y={node.y + 1} textAnchor="middle" dominantBaseline="middle"
                  fontSize="11" fontWeight="500" fill={colors.text}
                  fontFamily="Sora, sans-serif" style={{ userSelect: 'none', pointerEvents: 'none' }}>
                  {label}
                </text>
              </g>
            )
          })}
        </g>
      </svg>

      <p className="absolute bottom-4 right-4 text-xs text-slate-400">Drag nodes to rearrange • Click to inspect</p>
    </div>
  )
}
