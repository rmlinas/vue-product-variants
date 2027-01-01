import { describe, expect, test } from 'vitest'
import { effectScope, reactive, ref } from 'vue'
import { useProductVariants } from '../src/useProductVariants'
import type { Product } from '../src/types'
import { fullMatrix, partialMatrix, soldOutProduct } from './fixtures'

function withVariants(initial: Product | null) {
  const product = ref<Product | null>(initial)
  const scope = effectScope()
  const api = scope.run(() => useProductVariants(product))
  if (!api) throw new Error('Composable did not start')
  return { product, api, stop: () => scope.stop() }
}

describe('useProductVariants', () => {
  test('null input does not throw and stays empty', () => {
    const { api, stop } = withVariants(null)
    expect(api.selected.value).toEqual({})
    expect(api.variant.value).toBeNull()
    expect(api.stock.value).toBeNull()
    expect(api.canAdd.value).toBe(false)
    expect(api.isOffered(101)).toBe(false)
    expect(() => api.select(10, 101)).not.toThrow()
    expect(() => api.reset()).not.toThrow()
    stop()
  })

  test('starts on the first in-stock variant', () => {
    const { api, stop } = withVariants(fullMatrix)
    expect(api.selected.value).toEqual({ 10: 101, 20: 201 })
    expect(api.variant.value?.id).toBe(11)
    expect(api.stock.value).toBe(12)
    expect(api.canAdd.value).toBe(true)
    stop()
  })

  test('falls back to the first variant when every variant is sold out', () => {
    const { api, stop } = withVariants(soldOutProduct)
    expect(api.selected.value).toEqual({ 10: 101, 20: 201 })
    expect(api.variant.value?.id).toBe(51)
    expect(api.stock.value).toBe(0)
    expect(api.canAdd.value).toBe(false)
    stop()
  })

  test('stock updates from 2 to 0 keep the variant and disable add', () => {
    const initial: Product = {
      ...fullMatrix,
      variants: fullMatrix.variants.map((variant) =>
        variant.id === 11 ? { ...variant, stock: 2 } : { ...variant },
      ),
    }
    const { product, api, stop } = withVariants(initial)
    expect(api.variant.value?.id).toBe(11)
    expect(api.stock.value).toBe(2)
    expect(api.canAdd.value).toBe(true)

    product.value = {
      ...initial,
      variants: initial.variants.map((variant) =>
        variant.id === 11 ? { ...variant, stock: 0 } : variant,
      ),
    }

    expect(api.selected.value).toEqual({ 10: 101, 20: 201 })
    expect(api.variant.value?.id).toBe(11)
    expect(api.stock.value).toBe(0)
    expect(api.canAdd.value).toBe(false)
    stop()
  })

  test('switching product IDs drops previous option value IDs', () => {
    const { product, api, stop } = withVariants(fullMatrix)
    api.select(10, 102)
    api.select(20, 202)
    expect(api.variant.value?.id).toBe(14)

    product.value = partialMatrix
    expect(api.selected.value).toEqual({ 10: 101, 20: 201 })
    expect(Object.values(api.selected.value)).not.toContain(102)
    expect(Object.values(api.selected.value)).not.toContain(202)
    expect(api.variant.value?.id).toBe(21)
    stop()
  })

  test('latest selection is visible immediately without a reload', () => {
    const { api, stop } = withVariants(fullMatrix)
    api.select(10, 102)
    expect(api.selected.value).toEqual({ 10: 102, 20: 201 })
    expect(api.variant.value?.id).toBe(13)
    expect(api.canAdd.value).toBe(true)

    api.select(20, 202)
    expect(api.selected.value).toEqual({ 10: 102, 20: 202 })
    expect(api.variant.value?.id).toBe(14)
    expect(api.stock.value).toBe(0)
    expect(api.canAdd.value).toBe(false)
    stop()
  })

  test('reset restores the default in-stock combination', () => {
    const { api, stop } = withVariants(fullMatrix)
    api.select(10, 102)
    api.select(20, 202)
    api.reset()
    expect(api.selected.value).toEqual({ 10: 101, 20: 201 })
    expect(api.variant.value?.id).toBe(11)
    stop()
  })

  test('reactive product objects keep a still-valid combination after a stock edit', () => {
    const product = reactive<Product>({
      ...fullMatrix,
      variants: fullMatrix.variants.map((variant) => ({ ...variant })),
    })
    const scope = effectScope()
    const api = scope.run(() => useProductVariants(product))
    if (!api) throw new Error('Composable did not start')
    api.select(10, 102)
    const inkA5 = product.variants.find((variant) => variant.id === 13)
    if (!inkA5) throw new Error('missing variant')
    inkA5.stock = 0
    expect(api.selected.value).toEqual({ 10: 102, 20: 201 })
    expect(api.variant.value?.id).toBe(13)
    expect(api.stock.value).toBe(0)
    expect(api.canAdd.value).toBe(false)
    scope.stop()
  })
})
