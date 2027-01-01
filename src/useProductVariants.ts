import {
  computed,
  readonly,
  shallowRef,
  toValue,
  watch,
  type ComputedRef,
  type DeepReadonly,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'
import {
  applyOptionSelection,
  combinationStock,
  findMatchingVariant,
  isOptionValueOffered,
  selectionIsCompatible,
} from './core'
import type { OptionSelection, Product, Variant } from './types'

export interface ProductVariants {
  selected: DeepReadonly<Ref<OptionSelection>>
  variant: ComputedRef<Variant | null>
  stock: ComputedRef<number | null>
  canAdd: ComputedRef<boolean>
  select: (optionId: number, valueId: number) => void
  reset: () => void
  isOffered: (valueId: number) => boolean
}

function selectionFromVariant(product: Product, variant: Variant): OptionSelection {
  const next: OptionSelection = {}
  for (const valueId of variant.option_value_ids) {
    const option = product.options.find((item) => item.values.some((value) => value.id === valueId))
    if (option) next[option.id] = valueId
  }
  return next
}

function defaultSelection(product: Product): OptionSelection {
  const variant = product.variants.find((item) => item.stock > 0) ?? product.variants[0]
  if (!variant) return {}
  return selectionFromVariant(product, variant)
}

function selectionStillPresent(product: Product, selection: OptionSelection): boolean {
  if (product.options.length === 0) return product.variants.length > 0
  if (findMatchingVariant(product, selection)) return true
  return Object.keys(selection).length > 0 && selectionIsCompatible(product, selection)
}

export function useProductVariants(
  productRef: MaybeRefOrGetter<Product | null | undefined>,
): ProductVariants {
  const selected = shallowRef<OptionSelection>({})
  const product = computed(() => toValue(productRef) ?? null)

  const variant = computed(() => {
    const current = product.value
    if (!current) return null
    return findMatchingVariant(current, selected.value)
  })

  const stock = computed(() => {
    const current = product.value
    if (!current) return null
    return combinationStock(current, selected.value)
  })

  const canAdd = computed(() => stock.value != null && stock.value > 0)

  function reset(): void {
    const current = product.value
    selected.value = current ? defaultSelection(current) : {}
  }

  function select(optionId: number, valueId: number): void {
    const current = product.value
    if (!current) return
    selected.value = applyOptionSelection(current, selected.value, optionId, valueId)
  }

  function isOffered(valueId: number): boolean {
    const current = product.value
    if (!current) return false
    return isOptionValueOffered(current, valueId)
  }

  watch(
    () => toValue(productRef) ?? null,
    (current, previous) => {
      if (!current) {
        selected.value = {}
        return
      }
      if (!previous || previous.id !== current.id) {
        selected.value = defaultSelection(current)
        return
      }
      if (selectionStillPresent(current, selected.value)) return
      selected.value = defaultSelection(current)
    },
    { immediate: true, flush: 'sync' },
  )

  return {
    selected: readonly(selected),
    variant,
    stock,
    canAdd,
    select,
    reset,
    isOffered,
  }
}
