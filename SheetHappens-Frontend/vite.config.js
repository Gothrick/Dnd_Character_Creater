import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    // @3d-dice/dice-box (Babylon.js + Ammo) is only dynamically import()ed
    // when the ability-score wizard's "Dice roll" method is actually rolled
    // (see DiceRollPanel.jsx) — but Vite's dependency scanner otherwise
    // finds that import() via static analysis and eagerly pre-bundles the
    // whole ~5MB of it on every dev-server cold start, slowing down every
    // page, not just that one. Excluding it here keeps it lazy: Vite only
    // fetches/transforms it the moment the dynamic import actually runs.
    exclude: ['@3d-dice/dice-box'],
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.js'],
    globals: true,
  },
})
