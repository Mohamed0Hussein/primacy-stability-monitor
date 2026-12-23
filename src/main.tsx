import { createRoot } from 'react-dom/client'
import './index.css'
import { StartupError } from './components/StartupError'
import { installGlobalErrorHandlers } from './utils/errorLogging'
import { desktop, installDevtoolsShortcut } from './platform/desktop'

installGlobalErrorHandlers()
installDevtoolsShortcut()

const root = createRoot(document.getElementById('root')!)

// App is loaded dynamically so that an error while its modules start up
// (for example Firebase rejecting its config) shows a message instead of
// leaving a blank window.
import('./App.tsx')
  .then(({ default: App }) => root.render(<App />))
  .catch((err: unknown) => {
    const error = err instanceof Error ? err : new Error(String(err))
    desktop.logError({ source: 'startup', message: error.message, stack: error.stack })
    root.render(<StartupError message={error.message} />)
  })
