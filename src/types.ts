/**
 * Product variant selection types.
 *
 * Option value IDs are unique within a product: every `OptionValue.id` on a
 * given product appears in at most one option group, and variants refer to
 * those IDs through `option_value_ids`.
 */

export interface OptionValue {
  id: number
  label: string
}

export interface Option {
  id: number
  name: string
  values: OptionValue[]
}

export interface Variant {
  id: number
  sku: string
  name: string
  price_cents: number
  stock: number
  option_value_ids: number[]
}

export interface Product {
  id: number
  name: string
  options: Option[]
  variants: Variant[]
}

/** Maps option group ID to the currently chosen option value ID. */
export type OptionSelection = Record<number, number>
