// The one place the React app talks to the desktop shell (Tauri, in
// src-tauri/). Everything here is a no-op in a plain browser (`npm run dev`),
// so the app still runs there.
import { invoke, isTauri } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'

export interface UpdateInfo {
  version: string
}

export const isDesktop = isTauri()

// Subscribe to a shell event; returns an unsubscribe function that is safe to
// call before the subscription has finished setting up.
function on<T>(event: string, callback: (payload: T) => void): () => void {
  if (!isDesktop) return () => {}
  let unlisten: (() => void) | undefined
  let cancelled = false
  listen<T>(event, (e) => callback(e.payload)).then((off) => {
    if (cancelled) off()
    else unlisten = off
  })
  return () => {
    cancelled = true
    unlisten?.()
  }
}

export const desktop = {
  onUpdateAvailable: (cb: (info: UpdateInfo) => void) => on<UpdateInfo>('update:available', cb),
  onUpdateDownloaded: (cb: (info: UpdateInfo) => void) => on<UpdateInfo>('update:downloaded', cb),
  onUpdateError: (cb: (message: string) => void) => on<string>('update:error', cb),

  downloadUpdate: async () => {
    if (isDesktop) await invoke('download_update')
  },
  installUpdate: async () => {
    if (isDesktop) await invoke('install_update')
  },

  // Must never throw: it is called from error handlers.
  logError: (entry: { source: string; message: string; stack?: string }) => {
    if (!isDesktop) return
    invoke('log_error', { source: entry.source, message: entry.message, stack: entry.stack ?? null }).catch(() => {})
  },

  print: async () => {
    if (isDesktop) await invoke('print_page')
    else window.print()
  },

  toggleDevtools: () => {
    if (isDesktop) invoke('toggle_devtools').catch(() => {})
  },
}

// F12 / Ctrl+Shift+I open DevTools, including in installed builds.
export function installDevtoolsShortcut(): void {
  if (!isDesktop) return
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase()
    if (key === 'f12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && key === 'i')) {
      e.preventDefault()
      desktop.toggleDevtools()
    }
  })
}
