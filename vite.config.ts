import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // Astryx é publicado com o runtime JSX de dev (jsxDEV); no build de produção
      // esse símbolo não existe, então apontamos para um shim que delega ao jsx de
      // produção. Só no build — em dev o jsx-dev-runtime real funciona normalmente.
      ...(command === 'build'
        ? {
            'react/jsx-dev-runtime': fileURLToPath(
              new URL('./src/lib/jsx-dev-shim.ts', import.meta.url),
            ),
          }
        : {}),
    },
  },
  server: {
    port: 5173,
  },
}))
