import { AnimatePresence, motion } from 'framer-motion'
import { useRef } from 'react'
import { materialStops, shade } from './palette'
import { HARDWARE_ANCHOR, shapePath, VIEW_H, VIEW_W } from './shapes'
import type { EarringDesign, Stone, StoneType } from './types'

type EarringCanvasProps = {
  design: EarringDesign
  mode: 'add' | 'remove'
  selectedStoneId: string | null
  placeHint: string
  canvasAria: string
  stoneAria: string
  onPlaceStone: (x: number, y: number) => void
  onSelectStone: (id: string) => void
  onRemoveStone: (id: string) => void
  onMoveStone: (id: string, x: number, y: number) => void
}

const stonePaths: Record<Exclude<StoneType, 'round' | 'square'>, string> = {
  teardrop: 'M0 -12 C7 -4 8 6 0 11 C-8 6 -7 -4 0 -12 Z',
  marquise: 'M0 -13 C6 -6 6 6 0 13 C-6 6 -6 -6 0 -13 Z',
}

function StoneShape({ stone }: { stone: Stone }) {
  const bezel = shade(stone.color, -0.35)
  const common = { fill: stone.color, stroke: bezel, strokeWidth: 1.4 }

  if (stone.type === 'round') {
    return <circle r={11} {...common} />
  }
  if (stone.type === 'square') {
    return <rect x={-9.5} y={-9.5} width={19} height={19} rx={3.5} {...common} />
  }
  return <path d={stonePaths[stone.type]} {...common} />
}

export function EarringCanvas({
  design,
  mode,
  selectedStoneId,
  placeHint,
  canvasAria,
  stoneAria,
  onPlaceStone,
  onSelectStone,
  onRemoveStone,
  onMoveStone,
}: EarringCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const dragRef = useRef<{ id: string; pointerId: number; moved: boolean } | null>(null)
  const [top, mid, shadow, sheen] = materialStops[design.baseMaterial]

  const threadLight = shade(design.threadColor, 0.28)
  const threadDeep = shade(design.threadColor, -0.28)

  function toLocalPoint(clientX: number, clientY: number): { x: number; y: number } | null {
    const svg = svgRef.current
    if (!svg) return null
    const point = svg.createSVGPoint()
    point.x = clientX
    point.y = clientY
    const ctm = svg.getScreenCTM()
    if (!ctm) return null
    const local = point.matrixTransform(ctm.inverse())
    return { x: local.x, y: local.y }
  }

  function handleBackgroundClick(event: React.MouseEvent<SVGSVGElement>) {
    if (mode !== 'add') return
    const local = toLocalPoint(event.clientX, event.clientY)
    if (!local) return
    onPlaceStone(local.x, local.y)
  }

  function handleStoneActivate(stone: Stone) {
    // A drag just ended on this stone — suppress the trailing click.
    if (dragRef.current?.moved) return
    if (mode === 'remove') {
      onRemoveStone(stone.id)
    } else {
      onSelectStone(stone.id)
    }
  }

  function handleStonePointerDown(event: React.PointerEvent<SVGGElement>, stone: Stone) {
    if (mode === 'remove') return
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { id: stone.id, pointerId: event.pointerId, moved: false }
    onSelectStone(stone.id)
  }

  function handleStonePointerMove(event: React.PointerEvent<SVGGElement>, stone: Stone) {
    const drag = dragRef.current
    if (!drag || drag.id !== stone.id) return
    const local = toLocalPoint(event.clientX, event.clientY)
    if (!local) return
    drag.moved = true
    onMoveStone(stone.id, local.x, local.y)
  }

  function handleStonePointerUp(event: React.PointerEvent<SVGGElement>, stone: Stone) {
    const drag = dragRef.current
    if (!drag || drag.id !== stone.id) return
    event.currentTarget.releasePointerCapture(drag.pointerId)
    // Reset on the next frame so the trailing click can read `moved` first.
    requestAnimationFrame(() => {
      dragRef.current = null
    })
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className="h-full w-full touch-none select-none"
      role="application"
      aria-label={canvasAria}
      onClick={handleBackgroundClick}
      style={{ cursor: mode === 'add' ? 'crosshair' : 'default' }}
    >
      <defs>
        <linearGradient id="oya-thread" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={threadLight} />
          <stop offset="55%" stopColor={design.threadColor} />
          <stop offset="100%" stopColor={threadDeep} />
        </linearGradient>

        <linearGradient id="oya-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="45%" stopColor={mid} />
          <stop offset="80%" stopColor={shadow} />
          <stop offset="100%" stopColor={sheen} />
        </linearGradient>

        <radialGradient id="oya-gleam" cx="0.35" cy="0.3" r="0.7">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        <pattern id="oya-weave" width="15" height="10" patternUnits="userSpaceOnUse">
          <path d="M-1 5 Q3.5 -1 7.5 5 Q11.5 11 16 5" fill="none" stroke="#000000" strokeOpacity="0.16" strokeWidth="1.8" />
          <path d="M-1 5 Q3.5 11 7.5 5 Q11.5 -1 16 5" fill="none" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="1.1" />
        </pattern>
      </defs>

      {/* Ambient soft halo behind the piece */}
      <circle cx={VIEW_W / 2} cy={228} r={150} fill="url(#oya-gleam)" opacity={0.5} />

      {/* Metal ear hardware */}
      <g stroke="url(#oya-metal)" fill="none" strokeLinecap="round">
        <path d="M160 71 C160 42 124 40 124 68 C124 90 140 100 150 108" strokeWidth={4.4} />
      </g>
      <circle
        cx={HARDWARE_ANCHOR.x}
        cy={HARDWARE_ANCHOR.y}
        r={8}
        fill="none"
        stroke="url(#oya-metal)"
        strokeWidth={4}
      />

      {/* Woven macramé body — morphs between shapes */}
      <motion.path
        d={shapePath(design.shape)}
        animate={{ d: shapePath(design.shape) }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        fill="url(#oya-thread)"
        stroke={threadDeep}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <motion.path
        d={shapePath(design.shape)}
        animate={{ d: shapePath(design.shape) }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        fill="url(#oya-weave)"
        stroke="none"
      />

      {/* Decorative stones */}
      <AnimatePresence>
        {design.stones.map((stone) => (
          <g
            key={stone.id}
            transform={`translate(${stone.x} ${stone.y})`}
            style={{ cursor: mode === 'remove' ? 'pointer' : 'grab' }}
            role="button"
            aria-label={stoneAria}
            onPointerDown={(event) => handleStonePointerDown(event, stone)}
            onPointerMove={(event) => handleStonePointerMove(event, stone)}
            onPointerUp={(event) => handleStonePointerUp(event, stone)}
            onClick={(event) => {
              event.stopPropagation()
              handleStoneActivate(stone)
            }}
          >
            <motion.g
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
            >
              {selectedStoneId === stone.id && (
                <circle r={17} fill="none" stroke="#b75f3d" strokeWidth={1.6} strokeDasharray="3 3" />
              )}
              <StoneShape stone={stone} />
              <ellipse cx={-3} cy={-4} rx={3.4} ry={2.2} fill="#ffffff" opacity={0.6} />
            </motion.g>
          </g>
        ))}
      </AnimatePresence>

      {design.stones.length === 0 && (
        <text
          x={VIEW_W / 2}
          y={VIEW_H - 24}
          textAnchor="middle"
          className="fill-bark/45 font-sans"
          style={{ fontSize: 13, fontWeight: 600 }}
        >
          {placeHint}
        </text>
      )}
    </svg>
  )
}
