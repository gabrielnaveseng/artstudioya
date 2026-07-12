import { motion } from 'framer-motion'
import { Gem, Palette, RotateCcw, Shapes, Shuffle, Sparkles, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Section } from '../components/ui/Section'
import { EarringCanvas } from '../features/atelier/EarringCanvas'
import {
  colorName,
  materialOptions,
  materialStops,
  shapeOptions,
  stoneColors,
  stoneTypeOptions,
  threadColors,
} from '../features/atelier/palette'
import { shapePath, VIEW_H, VIEW_W } from '../features/atelier/shapes'
import type {
  EarringDesign,
  Stone,
  StoneType,
} from '../features/atelier/types'

const STORAGE_KEY = 'studio-oya-atelier'

const defaultDesign: EarringDesign = {
  shape: 'arc',
  threadColor: threadColors[0].value,
  baseMaterial: 'silver',
  stones: [],
}

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `stone-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function loadDesign(): EarringDesign {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultDesign
    const parsed = JSON.parse(raw) as Partial<EarringDesign>
    return {
      shape: parsed.shape ?? defaultDesign.shape,
      threadColor: parsed.threadColor ?? defaultDesign.threadColor,
      baseMaterial: parsed.baseMaterial ?? defaultDesign.baseMaterial,
      stones: Array.isArray(parsed.stones) ? parsed.stones : [],
    }
  } catch {
    return defaultDesign
  }
}

function StonePreview({ type }: { type: StoneType }) {
  return (
    <svg viewBox="-16 -16 32 32" className="size-5" aria-hidden="true">
      {type === 'round' && <circle r={11} fill="currentColor" />}
      {type === 'square' && <rect x={-9.5} y={-9.5} width={19} height={19} rx={3.5} fill="currentColor" />}
      {type === 'teardrop' && <path d="M0 -12 C7 -4 8 6 0 11 C-8 6 -7 -4 0 -12 Z" fill="currentColor" />}
      {type === 'marquise' && <path d="M0 -13 C6 -6 6 6 0 13 C-6 6 -6 -6 0 -13 Z" fill="currentColor" />}
    </svg>
  )
}

export function AtelierPage() {
  const { t } = useTranslation()

  const [design, setDesign] = useState<EarringDesign>(loadDesign)
  const [stoneType, setStoneType] = useState<StoneType>('round')
  const [stoneColor, setStoneColor] = useState<string>(stoneColors[0].value)
  const [mode, setMode] = useState<'add' | 'remove'>('add')
  const [selectedStoneId, setSelectedStoneId] = useState<string | null>(null)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(design))
    } catch {
      /* storage may be unavailable — ignore */
    }
  }, [design])

  const shapePreviews = useMemo(
    () => Object.fromEntries(shapeOptions.map((shape) => [shape, shapePath(shape)])),
    [],
  )

  function placeStone(x: number, y: number) {
    const stone: Stone = {
      id: createId(),
      x: clamp(x, 12, VIEW_W - 12),
      y: clamp(y, 44, VIEW_H - 32),
      type: stoneType,
      color: stoneColor,
    }
    setDesign((current) => ({ ...current, stones: [...current.stones, stone] }))
    setSelectedStoneId(stone.id)
  }

  function removeStone(id: string) {
    setDesign((current) => ({ ...current, stones: current.stones.filter((stone) => stone.id !== id) }))
    setSelectedStoneId((current) => (current === id ? null : current))
  }

  function moveStone(id: string, x: number, y: number) {
    const nx = clamp(x, 12, VIEW_W - 12)
    const ny = clamp(y, 44, VIEW_H - 32)
    setDesign((current) => ({
      ...current,
      stones: current.stones.map((stone) => (stone.id === id ? { ...stone, x: nx, y: ny } : stone)),
    }))
  }

  function randomize() {
    const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]
    const count = 2 + Math.floor(Math.random() * 4)
    const stones: Stone[] = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2
      const radius = 30 + Math.random() * 70
      return {
        id: createId(),
        x: clamp(VIEW_W / 2 + Math.cos(angle) * radius, 12, VIEW_W - 12),
        y: clamp(214 + Math.sin(angle) * radius, 44, VIEW_H - 32),
        type: pick(stoneTypeOptions),
        color: pick(stoneColors).value,
      }
    })
    setDesign({
      shape: pick(shapeOptions),
      threadColor: pick(threadColors).value,
      baseMaterial: pick(materialOptions),
      stones,
    })
    setSelectedStoneId(null)
  }

  function reset() {
    setDesign({ ...defaultDesign, stones: [] })
    setSelectedStoneId(null)
    setMode('add')
  }

  return (
    <Section eyebrow={t('atelier.eyebrow')} title={t('atelier.title')} intro={t('atelier.intro')}>
      <div className="grid gap-8 lg:grid-cols-[1fr_1.05fr] xl:grid-cols-[1fr_1fr]">
        {/* ── Live earring canvas ─────────────────────────────── */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-canopy/10 bg-gradient-to-b from-mist to-linen p-4 shadow-soft">
            <div className="pointer-events-none absolute inset-0 bg-weave [background-size:26px_26px] opacity-60" />
            <div className="relative mx-auto aspect-[320/420] w-full max-w-sm">
              <EarringCanvas
                design={design}
                mode={mode}
                selectedStoneId={selectedStoneId}
                placeHint={t('atelier.placeHint')}
                canvasAria={t('atelier.canvasAria')}
                stoneAria={t('atelier.stoneAria')}
                onPlaceStone={placeStone}
                onSelectStone={setSelectedStoneId}
                onRemoveStone={removeStone}
                onMoveStone={moveStone}
              />
            </div>
          </div>

          {/* Summary */}
          <div className="mt-5 grid grid-cols-2 gap-3 rounded-3xl border border-canopy/10 bg-mist p-5 text-sm sm:grid-cols-4">
            <SummaryItem label={t('atelier.summaryShape')} value={t(`atelier.shapes.${design.shape}`)} />
            <SummaryItem
              label={t('atelier.summaryThread')}
              value={colorName(threadColors, design.threadColor)}
              swatch={design.threadColor}
            />
            <SummaryItem
              label={t('atelier.summaryMaterial')}
              value={t(`atelier.materials.${design.baseMaterial}`)}
            />
            <SummaryItem label={t('atelier.summaryStones')} value={String(design.stones.length)} />
          </div>
        </div>

        {/* ── Controls ────────────────────────────────────────── */}
        <div className="grid gap-6">
          {/* Shape */}
          <ControlCard icon={<Shapes size={18} />} title={t('atelier.moldTitle')} hint={t('atelier.moldHint')}>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
              {shapeOptions.map((shape) => {
                const active = design.shape === shape
                return (
                  <button
                    key={shape}
                    type="button"
                    onClick={() => setDesign((current) => ({ ...current, shape }))}
                    aria-pressed={active}
                    className={`group flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 transition ${
                      active
                        ? 'border-clay bg-clay/10 text-clay shadow-soft'
                        : 'border-canopy/12 text-canopy hover:border-clay/50 hover:bg-clay/5'
                    }`}
                  >
                    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="h-10 w-full" aria-hidden="true">
                      <path d={shapePreviews[shape]} fill="currentColor" opacity={0.9} />
                    </svg>
                    <span className="text-[0.7rem] font-bold uppercase tracking-[0.1em]">
                      {t(`atelier.shapes.${shape}`)}
                    </span>
                  </button>
                )
              })}
            </div>
          </ControlCard>

          {/* Thread colour */}
          <ControlCard icon={<Palette size={18} />} title={t('atelier.threadTitle')}>
            <div className="flex flex-wrap gap-2.5">
              {threadColors.map((swatch) => {
                const active = design.threadColor === swatch.value
                return (
                  <button
                    key={swatch.value}
                    type="button"
                    title={swatch.name}
                    aria-label={swatch.name}
                    aria-pressed={active}
                    onClick={() => setDesign((current) => ({ ...current, threadColor: swatch.value }))}
                    className={`size-9 rounded-full border-2 transition hover:scale-110 ${
                      active ? 'border-clay ring-2 ring-clay/40 ring-offset-2 ring-offset-mist' : 'border-canopy/15'
                    }`}
                    style={{ backgroundColor: swatch.value }}
                  />
                )
              })}
            </div>
          </ControlCard>

          {/* Base material */}
          <ControlCard icon={<Sparkles size={18} />} title={t('atelier.materialTitle')}>
            <div className="grid grid-cols-2 gap-3">
              {materialOptions.map((material) => {
                const active = design.baseMaterial === material
                const [top, , shadow] = materialStops[material]
                return (
                  <button
                    key={material}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDesign((current) => ({ ...current, baseMaterial: material }))}
                    className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                      active
                        ? 'border-clay bg-clay/10 shadow-soft'
                        : 'border-canopy/12 hover:border-clay/50 hover:bg-clay/5'
                    }`}
                  >
                    <span
                      className="size-8 shrink-0 rounded-full border border-canopy/20"
                      style={{ background: `linear-gradient(135deg, ${top}, ${shadow})` }}
                    />
                    <span className="text-sm font-bold uppercase tracking-[0.1em] text-canopy">
                      {t(`atelier.materials.${material}`)}
                    </span>
                  </button>
                )
              })}
            </div>
          </ControlCard>

          {/* Stones */}
          <ControlCard icon={<Gem size={18} />} title={t('atelier.stonesTitle')} hint={t('atelier.modeHint')}>
            <div className="grid gap-4">
              <div className="inline-flex rounded-full border border-canopy/12 p-1">
                {(['add', 'remove'] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={mode === value}
                    onClick={() => setMode(value)}
                    className={`flex-1 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition ${
                      mode === value ? 'bg-canopy text-linen' : 'text-canopy hover:bg-canopy/10'
                    }`}
                  >
                    {value === 'add' ? t('atelier.modeAdd') : t('atelier.modeRemove')}
                  </button>
                ))}
              </div>

              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-bark/60">
                  {t('atelier.stoneTypeTitle')}
                </p>
                <div className="grid grid-cols-4 gap-2.5">
                  {stoneTypeOptions.map((type) => {
                    const active = stoneType === type
                    return (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setStoneType(type)}
                        className={`flex flex-col items-center gap-1 rounded-2xl border p-2 transition ${
                          active
                            ? 'border-clay bg-clay/10 text-clay'
                            : 'border-canopy/12 text-canopy hover:border-clay/50 hover:bg-clay/5'
                        }`}
                      >
                        <StonePreview type={type} />
                        <span className="text-[0.62rem] font-bold uppercase tracking-[0.08em]">
                          {t(`atelier.stoneTypes.${type}`)}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-bark/60">
                  {t('atelier.stoneColorTitle')}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {stoneColors.map((swatch) => {
                    const active = stoneColor === swatch.value
                    return (
                      <button
                        key={swatch.value}
                        type="button"
                        title={swatch.name}
                        aria-label={swatch.name}
                        aria-pressed={active}
                        onClick={() => setStoneColor(swatch.value)}
                        className={`size-9 rounded-full border-2 transition hover:scale-110 ${
                          active ? 'border-clay ring-2 ring-clay/40 ring-offset-2 ring-offset-mist' : 'border-canopy/15'
                        }`}
                        style={{ backgroundColor: swatch.value }}
                      />
                    )
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDesign((current) => ({ ...current, stones: [] }))
                  setSelectedStoneId(null)
                }}
                disabled={design.stones.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-canopy/20 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-canopy transition hover:border-clay hover:text-clay disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={15} /> {t('atelier.clearStones')}
              </button>
            </div>
          </ControlCard>

          {/* Global actions */}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={randomize}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-canopy px-5 text-sm font-bold uppercase tracking-[0.14em] text-linen shadow-soft transition hover:-translate-y-0.5 hover:bg-bark"
            >
              <Shuffle size={17} /> {t('atelier.randomize')}
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-canopy/25 px-5 text-sm font-bold uppercase tracking-[0.14em] text-canopy transition hover:border-clay hover:text-clay"
            >
              <RotateCcw size={16} /> {t('atelier.reset')}
            </button>
          </div>
        </div>
      </div>
    </Section>
  )
}

type ControlCardProps = {
  icon: React.ReactNode
  title: string
  hint?: string
  children: React.ReactNode
}

function ControlCard({ icon, title, hint, children }: ControlCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-3xl border border-canopy/10 bg-mist p-5 shadow-soft sm:p-6"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-full bg-canopy/10 text-canopy">{icon}</span>
        <div>
          <h3 className="font-display text-xl font-semibold leading-none text-canopy">{title}</h3>
          {hint && <p className="mt-1 text-xs text-bark/60">{hint}</p>}
        </div>
      </div>
      {children}
    </motion.div>
  )
}

type SummaryItemProps = {
  label: string
  value: string
  swatch?: string
}

function SummaryItem({ label, value, swatch }: SummaryItemProps) {
  return (
    <div>
      <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-bark/55">{label}</p>
      <div className="mt-1 flex items-center gap-1.5">
        {swatch && (
          <span
            className="size-3.5 shrink-0 rounded-full border border-canopy/20"
            style={{ backgroundColor: swatch }}
          />
        )}
        <p className="font-semibold text-canopy">{value}</p>
      </div>
    </div>
  )
}
