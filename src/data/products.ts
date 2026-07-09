export type Product = {
  id: string
  image: string
  translationKey: string
  tags: string[]
}

export const products: Product[] = [
  {
    id: 'arc-of-sara',
    image: `${import.meta.env.BASE_URL}images/earring-arc-sara.png`,
    translationKey: 'products.arcSara',
    tags: ['flexible', 'moldable', 'handcrafted', 'macrame'],
  },
]
