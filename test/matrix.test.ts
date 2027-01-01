import { describe, expect, test } from 'vitest'
import { effectScope, ref } from 'vue'
import { applyOptionSelection, findMatchingVariant } from '../src/core'
import { useProductVariants } from '../src/useProductVariants'
import type { OptionSelection, Product, Variant } from '../src/types'
import { threeGroupMatrix } from './fixtures'

function selectionFromVariant(product: Product, variant: Variant): OptionSelection {
  const next: OptionSelection = {}
  for (const option of product.options) {
    const valueId = variant.option_value_ids.find((id) => option.values.some((value) => value.id === id))
    if (valueId == null) throw new Error(`Variant ${variant.id} is missing option ${option.id}`)
    next[option.id] = valueId
  }
  return next
}

function applyTargetValues(product: Product, start: OptionSelection, target: Variant): OptionSelection {
  let selection = { ...start }
  for (const option of product.options) {
    const valueId = target.option_value_ids.find((id) => option.values.some((value) => value.id === id))
    if (valueId == null) throw new Error(`Target ${target.id} is missing option ${option.id}`)
    selection = applyOptionSelection(product, selection, option.id, valueId)
  }
  return selection
}

describe('three-group partial matrix', () => {
  test('keeps earlier groups in product order and lets the newest choice win', () => {
    const start = { 10: 101, 20: 201, 30: 301 }
    const afterInk = applyOptionSelection(threeGroupMatrix, start, 10, 102)
    expect(afterInk).toEqual({ 10: 102, 20: 201 })
    expect(findMatchingVariant(threeGroupMatrix, afterInk)).toBeNull()

    const afterLinen = applyOptionSelection(threeGroupMatrix, afterInk, 30, 302)
    expect(afterLinen).toEqual({ 10: 102, 20: 201, 30: 302 })
    expect(findMatchingVariant(threeGroupMatrix, afterLinen)?.id).toBe(33)

    const afterCotton = applyOptionSelection(threeGroupMatrix, start, 30, 302)
    expect(afterCotton[30]).toBe(302)
    expect(afterCotton[10]).toBe(101)
    expect(afterCotton[20]).toBeUndefined()
  })

  test('every existing variant is reachable from every starting variant', () => {
    for (const start of threeGroupMatrix.variants) {
      const startSelection = selectionFromVariant(threeGroupMatrix, start)
      for (const target of threeGroupMatrix.variants) {
        const reached = applyTargetValues(threeGroupMatrix, startSelection, target)
        expect(reached).toEqual(selectionFromVariant(threeGroupMatrix, target))
        expect(findMatchingVariant(threeGroupMatrix, reached)?.id).toBe(target.id)
      }
    }
  })

  test('sold-out variant stays reachable and cannot be added', () => {
    const product = ref(threeGroupMatrix)
    const scope = effectScope()
    const api = scope.run(() => useProductVariants(product))
    if (!api) throw new Error('Composable did not start')

    expect(api.variant.value?.id).toBe(31)
    api.select(10, 102)
    api.select(20, 201)
    api.select(30, 302)
    expect(api.selected.value).toEqual({ 10: 102, 20: 201, 30: 302 })
    expect(api.variant.value?.id).toBe(33)
    expect(api.stock.value).toBe(0)
    expect(api.canAdd.value).toBe(false)
    expect(api.isOffered(302)).toBe(true)
    scope.stop()
  })
})
