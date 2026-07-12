export type EarringShape = 'arc' | 'circle' | 'heart' | 'star' | 'teardrop' | 'flower'

export type BaseMaterial = 'silver' | 'steel'

export type StoneType = 'round' | 'teardrop' | 'marquise' | 'square'

export type Stone = {
  id: string
  x: number
  y: number
  type: StoneType
  color: string
}

export type EarringDesign = {
  shape: EarringShape
  threadColor: string
  baseMaterial: BaseMaterial
  stones: Stone[]
}
