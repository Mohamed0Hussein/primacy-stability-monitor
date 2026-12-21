// Shown when the app fails before React can mount (see main.tsx).
export function StartupError({ message }: { message: string }) {
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 560, margin: '15vh auto', padding: 24, color: '#111' }}>
      <h1 style={{ fontSize: 22, margin: '0 0 8px' }}>Primacy Stability Monitor couldn't start</h1>
      <p style={{ color: '#555', margin: '0 0 16px' }}>
        Something went wrong while loading the app. Try reloading; if it keeps happening, send this message and the
        error log to whoever maintains the app.
      </p>
      <pre style={{ background: '#f3f4f6', padding: 12, borderRadius: 6, whiteSpace: 'pre-wrap', fontSize: 13 }}>{message}</pre>
      <button
        type="button"
        onClick={() => window.location.reload()}
        style={{ marginTop: 16, padding: '10px 16px', borderRadius: 6, border: 0, background: '#111', color: '#fff', cursor: 'pointer' }}
      >
        Reload
      </button>
    </div>
  )
}
