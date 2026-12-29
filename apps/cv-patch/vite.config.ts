import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

const config = defineConfig({
  plugins: [
    tailwindcss(),
    tanstackStart(),
    // nitro's plugin breaks module resolution under vitest, and tests don't need the server build
    ...(process.env.VITEST ? [] : [nitro()]),
    viteReact(),
  ],
  resolve: { tsconfigPaths: true },
})

export default config
