import type { EarringShape } from './types'

/**
 * Parametric earring outlines.
 *
 * Every shape is sampled into exactly `SAMPLES` points and serialised with an
 * identical path command structure (`M` + `L`×(SAMPLES-1) + `Z`). Because the
 * number structure matches across all shapes, framer-motion can smoothly
 * interpolate the `d` attribute — the malleable "molding" effect between forms.
 */

export const VIEW_W = 320
export const VIEW_H = 420

const CX = 160
const CY = 214
const R = 118
const SAMPLES = 140

/** Fixed anchor point where the metal hardware attaches to the woven piece. */
export const HARDWARE_ANCHOR = { x: CX, y: 96 }

type Pt = { x: number; y: number }

function toPath(points: Pt[]): string {
  return (
    points
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
      .join(' ') + ' Z'
  )
}

/** Sample a radial shape whose radius is a function of the loop parameter t ∈ [0, 1). */
function sampleRadial(radius: (t: number) => number): Pt[] {
  const points: Pt[] = []
  for (let i = 0; i < SAMPLES; i++) {
    const t = i / SAMPLES
    const angle = -Math.PI / 2 + t * Math.PI * 2
    const r = radius(t)
    points.push({ x: CX + Math.cos(angle) * r, y: CY + Math.sin(angle) * r })
  }
  return points
}

function starRadius(t: number): number {
  const points = 5
  const seg = (t * points) % 1
  const triangle = seg < 0.5 ? seg / 0.5 : (1 - seg) / 0.5
  const tip = 1 - triangle
  const inner = 0.46
  return R * (inner + (1 - inner) * tip)
}

function flowerRadius(t: number): number {
  return R * (0.72 + 0.28 * Math.cos(2 * Math.PI * 6 * t))
}

function heartPoints(): Pt[] {
  const points: Pt[] = []
  const scale = R / 17
  for (let i = 0; i < SAMPLES; i++) {
    const a = (i / SAMPLES) * Math.PI * 2
    const hx = 16 * Math.pow(Math.sin(a), 3)
    const hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)
    points.push({ x: CX + hx * scale, y: CY - hy * scale - 46 })
  }
  return points
}

function teardropPoints(): Pt[] {
  const points: Pt[] = []
  for (let i = 0; i < SAMPLES; i++) {
    const a = (i / SAMPLES) * Math.PI * 2
    const px = Math.cos(a)
    const py = Math.sin(a) * Math.pow(Math.sin(a / 2), 1.6)
    points.push({ x: CX + py * R * 1.15, y: CY - px * R * 0.98 })
  }
  return points
}

function arcPoints(): Pt[] {
  const points: Pt[] = []
  const outer = R
  const inner = R * 0.6
  const gap = 0.55
  const a0 = Math.PI / 2 + gap
  const a1 = Math.PI / 2 - gap + Math.PI * 2
  const half = SAMPLES / 2
  for (let i = 0; i < half; i++) {
    const a = a0 + (a1 - a0) * (i / (half - 1))
    points.push({ x: CX + Math.cos(a) * outer, y: CY + Math.sin(a) * outer })
  }
  for (let i = 0; i < half; i++) {
    const a = a1 + (a0 - a1) * (i / (half - 1))
    points.push({ x: CX + Math.cos(a) * inner, y: CY + Math.sin(a) * inner })
  }
  return points
}

export function shapePath(shape: EarringShape): string {
  switch (shape) {
    case 'circle':
      return toPath(sampleRadial(() => R))
    case 'star':
      return toPath(sampleRadial(starRadius))
    case 'flower':
      return toPath(sampleRadial(flowerRadius))
    case 'heart':
      return toPath(heartPoints())
    case 'teardrop':
      return toPath(teardropPoints())
    case 'arc':
    default:
      return toPath(arcPoints())
  }
}
