import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const rootDir = resolve(import.meta.dirname)

export default defineConfig(({ mode }) => {
  if (mode === 'example') {
    return {
      plugins: [vue()],
      root: resolve(rootDir, 'examples'),
      server: {
        host: '127.0.0.1',
        port: 5173,
      },
      build: {
        outDir: resolve(rootDir, 'dist-example'),
        emptyOutDir: true,
      },
    }
  }

  return {
    plugins: [vue()],
    build: {
      lib: {
        entry: {
          index: resolve(rootDir, 'src/index.ts'),
          core: resolve(rootDir, 'src/core.ts'),
        },
        formats: ['es'],
        fileName: (_format, entryName) => `${entryName}.js`,
      },
      rollupOptions: {
        external: ['vue'],
      },
      sourcemap: false,
    },
  }
})
