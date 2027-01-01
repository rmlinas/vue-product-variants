import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..')

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', encoding: 'utf8' })
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed with ${result.status}`)
  }
}

function packArchive() {
  const result = spawnSync('npm', ['pack', '--silent'], {
    cwd: packageRoot,
    encoding: 'utf8',
  })
  if (result.status !== 0) {
    throw new Error(result.stderr || 'npm pack failed')
  }
  const filename = result.stdout.trim().split('\n').at(-1)
  if (!filename) throw new Error('npm pack did not print an archive name')
  return join(packageRoot, filename)
}

const archive = packArchive()
const work = mkdtempSync(join(tmpdir(), 'vue-product-variants-'))

try {
  const coreDir = join(work, 'core-consumer')
  mkdirSync(coreDir)
  writeFileSync(
    join(coreDir, 'package.json'),
    JSON.stringify({ name: 'core-consumer', private: true, type: 'module' }, null, 2),
  )
  run('npm', ['install', archive], coreDir)
  writeFileSync(
    join(coreDir, 'check.mjs'),
    `import { combinationStock, findMatchingVariant } from 'vue-product-variants/core'

const product = {
  id: 1,
  name: 'Synthetic Clip',
  options: [],
  variants: [{ id: 99, sku: 'CLIP-STANDARD', name: 'Standard', price_cents: 1800, stock: 8, option_value_ids: [] }],
}

const variant = findMatchingVariant(product, {})
if (variant?.id !== 99) throw new Error('core import did not resolve the no-option variant')
if (combinationStock(product, {}) !== 8) throw new Error('core import did not report stock')
console.log('core-ok')
`,
  )
  run('node', ['check.mjs'], coreDir)

  const vueDir = join(work, 'vue-consumer')
  mkdirSync(join(vueDir, 'src'), { recursive: true })
  writeFileSync(
    join(vueDir, 'package.json'),
    JSON.stringify(
      {
        name: 'vue-consumer',
        private: true,
        type: 'module',
        scripts: { build: 'vite build' },
      },
      null,
      2,
    ),
  )
  writeFileSync(
    join(vueDir, 'index.html'),
    '<!doctype html><html><body><div id="app"></div><script type="module" src="/src/main.ts"></script></body></html>\n',
  )
  writeFileSync(
    join(vueDir, 'vite.config.ts'),
    "import { defineConfig } from 'vite'\nimport vue from '@vitejs/plugin-vue'\nexport default defineConfig({ plugins: [vue()] })\n",
  )
  writeFileSync(
    join(vueDir, 'src/main.ts'),
    `import { createApp, ref } from 'vue'
import { useProductVariants } from 'vue-product-variants'
import App from './App.vue'

const product = ref({
  id: 1,
  name: 'Synthetic Notebook',
  options: [{ id: 10, name: 'Color', values: [{ id: 101, label: 'Sand' }] }],
  variants: [{ id: 11, sku: 'SAND', name: 'Sand', price_cents: 1200, stock: 2, option_value_ids: [101] }],
})

createApp(App, { product }).mount('#app')
export { useProductVariants, product }
`,
  )
  writeFileSync(
    join(vueDir, 'src/App.vue'),
    `<script setup lang="ts">
import { useProductVariants } from 'vue-product-variants'
import type { Product } from 'vue-product-variants'

const props = defineProps<{ product: Product }>()
const product = props.product
const { variant, canAdd } = useProductVariants(() => product)
</script>
<template>
  <p>{{ variant?.name }} {{ canAdd }}</p>
</template>
`,
  )
  run('npm', ['install', 'vue@3.5.48', 'vite@6.4.6', '@vitejs/plugin-vue@6.0.2', 'typescript@5.7.2', archive], vueDir)
  run('npx', ['vite', 'build'], vueDir)
  const bundled = readFileSync(join(vueDir, 'dist/assets', readdirJs(vueDir)), 'utf8')
  if (!bundled.includes('Synthetic Notebook') && !bundled.includes('Sand')) {
    throw new Error('Vue consumer build did not include the composable usage')
  }
  console.log('vue-ok')
} finally {
  rmSync(work, { recursive: true, force: true })
  rmSync(archive, { force: true })
}

function readdirJs(vueDir) {
  const result = spawnSync('bash', ['-lc', 'ls dist/assets/*.js'], { cwd: vueDir, encoding: 'utf8' })
  const name = result.stdout.trim().split('/').at(-1)
  if (!name) throw new Error('Vue consumer build produced no JS asset')
  return name
}
