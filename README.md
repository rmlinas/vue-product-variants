# vue-product-variants

Vue 3 helpers for choosing product option values and matching the corresponding variant.

The package ships two entry points:

- `vue-product-variants` — Vue composable `useProductVariants`
- `vue-product-variants/core` — pure selection functions with no Vue or DOM dependency

Vue 3 is a peer dependency and is not bundled.

## Screenshot

![Vue Product Variants demo with a synthetic notebook, color and size choices](docs/screenshots/vue-product-variants.png)

Captured from the included demo.

## Install

```sh
npm install vue-product-variants vue
```

## Data contract

`Product`, `Option`, `Variant`, and `OptionSelection` use numeric IDs. Each variant keeps `option_value_ids` and `stock`.

Option value IDs are unique within a product: a value ID belongs to one option group, and variants refer to those IDs.

`stock = 0` means the combination exists and is sold out. An unfinished selection has no matching variant and reports `null` stock.

## Vue usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useProductVariants } from 'vue-product-variants'
import type { Product } from 'vue-product-variants'

const product = ref<Product | null>(null)
const { selected, variant, stock, canAdd, select, reset, isOffered } = useProductVariants(product)
</script>
```

`useProductVariants(productRef)` returns readonly `selected`, `variant`, `stock`, and `canAdd`, plus `select`, `reset`, and `isOffered`.

- A `null` product is valid and produces an empty selection.
- The first in-stock variant is selected by default. If every variant is sold out, the first variant is used.
- Changing the product ID resets the selection.
- Updating stock on the same product keeps a combination that still exists.
- Selecting a value keeps earlier choices only when they remain compatible, in product option order. The newest choice wins.

## Node usage

```js
import { applyOptionSelection, combinationStock, findMatchingVariant } from 'vue-product-variants/core'

const next = applyOptionSelection(product, { 10: 101, 20: 201 }, 10, 102)
const variant = findMatchingVariant(product, next)
const stock = combinationStock(product, next)
```

`applyOptionSelection` throws `RangeError` when `valueId` does not belong to `optionId`. Input objects are not mutated.

## Local demo

```sh
npm ci
npm run dev
```

The demo uses synthetic fixtures only. Option buttons expose `aria-pressed` and work with Tab, Enter, and Space.

## Scripts

```sh
npm test
npm run typecheck
npm run build
npm run build:example
```

## License

MIT. See `LICENSE` and `THIRD_PARTY_NOTICES.md`.
