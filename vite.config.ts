import { defineConfig, loadEnv, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// The Firebase web config is baked into the bundle at build time. Without it
// the packaged app throws on startup and shows a blank window, so a build
// (local or CI) must stop rather than ship that.
const REQUIRED_ENV = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
]

function requireEnv(): Plugin {
  return {
    name: 'require-env',
    apply: 'build',
    configResolved(config) {
      const env = loadEnv(config.mode, config.envDir || process.cwd(), 'VITE_')
      const missing = REQUIRED_ENV.filter((k) => !env[k] && !process.env[k])
      if (missing.length) {
        throw new Error(
          `Missing ${missing.join(', ')}. Add them to .env (local builds) or as ` +
            'GitHub Actions secrets (release builds) before building.'
        )
      }
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  base: './',
  plugins: [requireEnv(), react(), tailwindcss()],
  // Tauri (src-tauri/tauri.conf.json devUrl) expects the dev server here.
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true,
    // Don't watch the Rust side: Cargo locks files in src-tauri/target while
    // compiling, which crashes the watcher on Windows (EBUSY). Tauri watches
    // src-tauri itself and rebuilds the shell.
    watch: { ignored: ['**/src-tauri/**'] },
  },
  resolve: {
    alias: {
      '@/': path.resolve(__dirname, './src'),
    },
  },
})
