import type { Option, OptionSelection, Product, Variant } from './types'

function optionById(product: Product, optionId: number): Option | undefined {
  return product.options.find((option) => option.id === optionId)
}

function assertOptionValue(product: Product, optionId: number, valueId: number): void {
  const option = optionById(product, optionId)
  if (!option || !option.values.some((value) => value.id === valueId)) {
    throw new RangeError(`Option value ${valueId} does not belong to option ${optionId}`)
  }
}

function selectedValueIds(product: Product, selection: OptionSelection): number[] | null {
  const ids: number[] = []
  for (const option of product.options) {
    const valueId = selection[option.id]
    if (valueId == null) return null
    ids.push(valueId)
  }
  return ids
}

function variantContains(variant: Variant, valueIds: number[]): boolean {
  const ids = new Set(variant.option_value_ids)
  return valueIds.every((valueId) => ids.has(valueId))
}

export function isOptionValueOffered(product: Product, valueId: number): boolean {
  return product.variants.some((variant) => variant.option_value_ids.includes(valueId))
}

export function selectionIsCompatible(product: Product, selection: OptionSelection): boolean {
  const valueIds = Object.values(selection)
  if (valueIds.length === 0) return product.variants.length > 0
  return product.variants.some((variant) => variantContains(variant, valueIds))
}

export function findMatchingVariant(product: Product, selection: OptionSelection): Variant | null {
  if (product.options.length === 0) return product.variants[0] ?? null
  const valueIds = selectedValueIds(product, selection)
  if (!valueIds) return null
  return product.variants.find((variant) => variantContains(variant, valueIds)) ?? null
}

export function combinationExists(product: Product, selection: OptionSelection): boolean {
  return findMatchingVariant(product, selection) !== null
}

export function combinationStock(product: Product, selection: OptionSelection): number | null {
  const variant = findMatchingVariant(product, selection)
  return variant ? variant.stock : null
}

export function applyOptionSelection(
  product: Product,
  current: OptionSelection,
  optionId: number,
  valueId: number,
): OptionSelection {
  assertOptionValue(product, optionId, valueId)

  const next: OptionSelection = { [optionId]: valueId }
  for (const option of product.options) {
    if (option.id === optionId) continue
    const previous = current[option.id]
    if (previous == null) continue
    const candidate = { ...next, [option.id]: previous }
    if (selectionIsCompatible(product, candidate)) {
      next[option.id] = previous
    }
  }
  return next
}

export type { Option, OptionSelection, OptionValue, Product, Variant } from './types'
