<script setup lang="ts">
import { computed, ref } from 'vue'
import { useProductVariants } from '../src/index'
import type { Product } from '../src/types'
import { fullMatrix, partialMatrix, threeGroupMatrix } from '../test/fixtures'

const catalog: Product[] = [fullMatrix, partialMatrix, threeGroupMatrix]
const product = ref<Product | null>(catalog[0] ?? null)
const { selected, variant, stock, canAdd, select, reset, isOffered } = useProductVariants(product)

const statusText = computed(() => {
  if (!product.value) return 'No product selected'
  if (!variant.value) return 'Select every option to match a variant'
  if (stock.value === 0) return `${variant.value.name} is sold out`
  return `${variant.value.name} · ${stock.value} in stock`
})

function chooseProduct(next: Product) {
  product.value = next
}
</script>

<template>
  <main>
    <h1>Product variants</h1>
    <p>Local synthetic catalog. Use Tab to move between controls and Enter or Space to choose a value.</p>

    <section aria-labelledby="product-heading">
      <h2 id="product-heading">Product</h2>
      <div class="row">
        <button
          v-for="item in catalog"
          :key="item.id"
          type="button"
          :aria-pressed="product?.id === item.id"
          @click="chooseProduct(item)"
        >
          {{ item.name }}
        </button>
      </div>
    </section>

    <section v-if="product" aria-labelledby="options-heading">
      <h2 id="options-heading">Options</h2>
      <fieldset v-for="option in product.options" :key="option.id">
        <legend>{{ option.name }}</legend>
        <div class="row">
          <button
            v-for="value in option.values"
            :key="value.id"
            type="button"
            :aria-pressed="selected[option.id] === value.id"
            :disabled="!isOffered(value.id) && selected[option.id] !== value.id"
            @click="select(option.id, value.id)"
          >
            {{ value.label }}
          </button>
        </div>
      </fieldset>
    </section>

    <p data-testid="variant-status" role="status">{{ statusText }}</p>
    <div class="row">
      <button type="button" data-testid="add-variant" :disabled="!canAdd">Add variant</button>
      <button type="button" @click="reset">Reset</button>
    </div>
  </main>
</template>

<style scoped>
h1,
h2 {
  font-weight: 600;
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.5rem 0 1rem;
}
button {
  border: 1px solid #1f1a14;
  background: #fffaf2;
  color: inherit;
  padding: 0.45rem 0.8rem;
  cursor: pointer;
}
button[aria-pressed='true'] {
  background: #1f1a14;
  color: #fffaf2;
}
button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}
button:focus-visible {
  outline: 3px solid #9a3412;
  outline-offset: 2px;
}
fieldset {
  border: 1px solid #c4b8a5;
  margin: 0 0 0.75rem;
}
</style>
