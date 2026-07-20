/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { createLogger, defineConfig } from 'vite'

// @duckdb/duckdb-wasm's prebuilt worker bundles carry a sourcemap pointing
// at @duckdb/apache-arrow's source. Under pnpm's nested node_modules, that
// sibling package resolves outside duckdb-wasm's own package directory, so
// Vite's dev-server sourcemap check warns on every load. Harmless (it only
// skips inlining that one file's sourcesContent) — silenced here so it
// doesn't bury real warnings.
const logger = createLogger()
const warnOnce = logger.warnOnce
logger.warnOnce = (msg, options) => {
  if (msg.includes('outside its package') && msg.includes('apache-arrow'))
    return
  warnOnce(msg, options)
}

export default defineConfig({
  customLogger: logger,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
