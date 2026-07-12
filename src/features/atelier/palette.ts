import type { BaseMaterial, EarringShape, StoneType } from './types'

export type ColorSwatch = { value: string; name: string }

/** Macramé cord colours — brand tones mixed with vibrant, artisanal shades. */
export const threadColors: ColorSwatch[] = [
  { value: '#e8dcc0', name: 'Natural Linen' },
  { value: '#d89262', name: 'Ember' },
  { value: '#b75f3d', name: 'Clay' },
  { value: '#c98a94', name: 'Dusty Rose' },
  { value: '#7d8c54', name: 'Moss' },
  { value: '#173f35', name: 'Canopy' },
  { value: '#457b83', name: 'River' },
  { value: '#6b4a63', name: 'Plum' },
  { value: '#2f2b27', name: 'Charcoal' },
  { value: '#f4ece0', name: 'Ivory' },
]

/** Decorative stone colours. */
export const stoneColors: ColorSwatch[] = [
  { value: '#e0a458', name: 'Amber' },
  { value: '#e7b7c0', name: 'Rose Quartz' },
  { value: '#47b3a8', name: 'Turquoise' },
  { value: '#9b6bb0', name: 'Amethyst' },
  { value: '#f2cd5c', name: 'Citrine' },
  { value: '#2f8f6a', name: 'Emerald' },
  { value: '#c8d0d8', name: 'Moonstone' },
  { value: '#2b2b2f', name: 'Onyx' },
]

export const shapeOptions: EarringShape[] = ['arc', 'circle', 'heart', 'star', 'teardrop', 'flower']

export const stoneTypeOptions: StoneType[] = ['round', 'teardrop', 'marquise', 'square']

export const materialOptions: BaseMaterial[] = ['silver', 'steel']

/** Metallic gradient stops (top → mid → shadow → sheen) per base material. */
export const materialStops: Record<BaseMaterial, [string, string, string, string]> = {
  silver: ['#f7f8fa', '#cfd3da', '#9aa0aa', '#e9ebef'],
  steel: ['#eef2f4', '#b7c0c6', '#7f878e', '#d3d9dd'],
}

/** Lighten (amount > 0) or darken (amount < 0) a hex colour. amount ∈ [-1, 1]. */
export function shade(hex: string, amount: number): string {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  const num = parseInt(full, 16)
  const r = (num >> 16) & 255
  const g = (num >> 8) & 255
  const b = num & 255
  const target = amount < 0 ? 0 : 255
  const p = Math.abs(amount)
  const nr = Math.round((target - r) * p + r)
  const ng = Math.round((target - g) * p + g)
  const nb = Math.round((target - b) * p + b)
  return `#${((1 << 24) + (nr << 16) + (ng << 8) + nb).toString(16).slice(1)}`
}

export function colorName(swatches: ColorSwatch[], value: string): string {
  return swatches.find((swatch) => swatch.value === value)?.name ?? value
}
