import type { Option, Product, Variant } from '../src/types'

function option(id: number, name: string, values: Array<[number, string]>): Option {
  return { id, name, values: values.map(([valueId, label]) => ({ id: valueId, label })) }
}

function variant(
  id: number,
  name: string,
  sku: string,
  price_cents: number,
  stock: number,
  option_value_ids: number[],
): Variant {
  return { id, name, sku, price_cents, stock, option_value_ids }
}

function product(id: number, name: string, options: Option[], variants: Variant[]): Product {
  return { id, name, options, variants }
}

const color = option(10, 'Color', [
  [101, 'Sand'],
  [102, 'Ink'],
])
const size = option(20, 'Size', [
  [201, 'A5'],
  [202, 'A4'],
])
const material = option(30, 'Material', [
  [301, 'Cotton'],
  [302, 'Linen'],
])

/** Full Color × Size matrix. Ink / A4 is sold out (`stock = 0`). */
export const fullMatrix: Product = product(
  1,
  'Synthetic Notebook',
  [color, size],
  [
    variant(11, 'Sand / A5', 'SAND-A5', 1200, 12, [101, 201]),
    variant(12, 'Sand / A4', 'SAND-A4', 1500, 8, [101, 202]),
    variant(13, 'Ink / A5', 'INK-A5', 1200, 5, [102, 201]),
    variant(14, 'Ink / A4', 'INK-A4', 1500, 0, [102, 202]),
  ],
)

/**
 * Partial Color × Size matrix. Only Sand / A5 and Ink / A4 exist.
 * Ink / A4 is sold out (`stock = 0`).
 */
export const partialMatrix: Product = product(
  2,
  'Synthetic Disjoint Notebook',
  [color, size],
  [
    variant(21, 'Sand / A5', 'SAND-A5', 1200, 12, [101, 201]),
    variant(22, 'Ink / A4', 'INK-A4', 1500, 0, [102, 202]),
  ],
)

/**
 * Partial Color × Size × Material matrix. Four of eight combinations exist.
 * Ink / A5 / Linen is sold out (`stock = 0`).
 */
export const threeGroupMatrix: Product = product(
  3,
  'Synthetic Field Tote',
  [color, size, material],
  [
    variant(31, 'Sand / A5 / Cotton', 'SAND-A5-COTTON', 2400, 4, [101, 201, 301]),
    variant(32, 'Sand / A4 / Linen', 'SAND-A4-LINEN', 2600, 2, [101, 202, 302]),
    variant(33, 'Ink / A5 / Linen', 'INK-A5-LINEN', 2400, 0, [102, 201, 302]),
    variant(34, 'Ink / A4 / Cotton', 'INK-A4-COTTON', 2600, 3, [102, 202, 301]),
  ],
)

/** Product with no option groups and a single variant. */
export const simpleProduct: Product = product(
  4,
  'Synthetic Clip',
  [],
  [variant(99, 'Standard', 'CLIP-STANDARD', 1800, 8, [])],
)

/** Every variant sold out; default selection falls back to the first variant. */
export const soldOutProduct: Product = product(
  5,
  'Synthetic Sold-out Notebook',
  [color, size],
  [
    variant(51, 'Sand / A5', 'SAND-A5', 1200, 0, [101, 201]),
    variant(52, 'Ink / A4', 'INK-A4', 1500, 0, [102, 202]),
  ],
)

export const fixtureProducts = [
  fullMatrix,
  partialMatrix,
  threeGroupMatrix,
  simpleProduct,
  soldOutProduct,
] as const
