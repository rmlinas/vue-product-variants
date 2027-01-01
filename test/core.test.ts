import { describe, expect, test } from 'vitest'
import {
  applyOptionSelection,
  combinationExists,
  combinationStock,
  findMatchingVariant,
  isOptionValueOffered,
  selectionIsCompatible,
} from '../src/core'
import type { OptionSelection, Product } from '../src/types'
import { fullMatrix, partialMatrix, simpleProduct } from './fixtures'

function freezeProduct(product: Product): Product {
  return Object.freeze({
    ...product,
    options: Object.freeze(
      product.options.map((option) =>
        Object.freeze({
          ...option,
          values: Object.freeze(option.values.map((value) => Object.freeze({ ...value }))),
        }),
      ),
    ) as Product['options'],
    variants: Object.freeze(
      product.variants.map((variant) =>
        Object.freeze({
          ...variant,
          option_value_ids: Object.freeze([...variant.option_value_ids]) as number[],
        }),
      ),
    ) as Product['variants'],
  })
}

describe('applyOptionSelection', () => {
  test('Sand/A5 to Ink keeps only Ink, then A4 finds the exact variant', () => {
    const current: OptionSelection = { 10: 101, 20: 201 }
    const afterInk = applyOptionSelection(partialMatrix, current, 10, 102)
    expect(afterInk).toEqual({ 10: 102 })
    expect(current).toEqual({ 10: 101, 20: 201 })
    expect(findMatchingVariant(partialMatrix, afterInk)).toBeNull()
    expect(combinationExists(partialMatrix, afterInk)).toBe(false)
    expect(combinationStock(partialMatrix, afterInk)).toBeNull()

    const afterA4 = applyOptionSelection(partialMatrix, afterInk, 20, 202)
    expect(afterA4).toEqual({ 10: 102, 20: 202 })
    const match = findMatchingVariant(partialMatrix, afterA4)
    expect(match?.id).toBe(22)
    expect(combinationExists(partialMatrix, afterA4)).toBe(true)
    expect(combinationStock(partialMatrix, afterA4)).toBe(0)
  })

  test('full matrix color change keeps the current size', () => {
    const next = applyOptionSelection(fullMatrix, { 10: 101, 20: 201 }, 10, 102)
    expect(next).toEqual({ 10: 102, 20: 201 })
    expect(findMatchingVariant(fullMatrix, next)?.id).toBe(13)
  })

  test('does not mutate the product or the current selection', () => {
    const product = freezeProduct(partialMatrix)
    const current = Object.freeze({ 10: 101, 20: 201 })
    const next = applyOptionSelection(product, current, 10, 102)
    expect(next).toEqual({ 10: 102 })
    expect(current).toEqual({ 10: 101, 20: 201 })
    expect(product.variants[0]?.stock).toBe(12)
  })

  test('throws RangeError when the value does not belong to the option', () => {
    expect(() => applyOptionSelection(fullMatrix, {}, 10, 201)).toThrow(RangeError)
    expect(() => applyOptionSelection(fullMatrix, {}, 99, 101)).toThrow(RangeError)
    expect(() => applyOptionSelection(fullMatrix, { 10: 101 }, 20, 101)).toThrow(RangeError)
  })
})

describe('combination existence and stock', () => {
  test('sold-out variant has stock 0, unfinished selection has null', () => {
    const soldOut = { 10: 102, 20: 202 }
    expect(combinationExists(fullMatrix, soldOut)).toBe(true)
    expect(combinationStock(fullMatrix, soldOut)).toBe(0)
    expect(findMatchingVariant(fullMatrix, soldOut)?.sku).toBe('INK-A4')

    expect(combinationExists(fullMatrix, { 10: 102 })).toBe(false)
    expect(combinationStock(fullMatrix, { 10: 102 })).toBeNull()
    expect(findMatchingVariant(fullMatrix, { 10: 102 })).toBeNull()
  })

  test('a single variant with no options still resolves', () => {
    expect(findMatchingVariant(simpleProduct, {})?.id).toBe(99)
    expect(combinationExists(simpleProduct, {})).toBe(true)
    expect(combinationStock(simpleProduct, {})).toBe(8)
  })
})

describe('offered values and compatibility', () => {
  test('reports whether a value appears in any variant', () => {
    expect(isOptionValueOffered(partialMatrix, 101)).toBe(true)
    expect(isOptionValueOffered(partialMatrix, 202)).toBe(true)
    expect(isOptionValueOffered(partialMatrix, 999)).toBe(false)
  })

  test('partial combinations stay compatible only when a variant contains them', () => {
    expect(selectionIsCompatible(partialMatrix, { 10: 101, 20: 201 })).toBe(true)
    expect(selectionIsCompatible(partialMatrix, { 10: 101, 20: 202 })).toBe(false)
    expect(selectionIsCompatible(partialMatrix, { 10: 102 })).toBe(true)
    expect(selectionIsCompatible(simpleProduct, {})).toBe(true)
  })
})
