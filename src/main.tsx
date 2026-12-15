import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import '@fontsource/geist-sans/400.css'
import '@fontsource/geist-sans/500.css'
import '@fontsource/geist-sans/600.css'
import '@fontsource/geist-sans/700.css'
import '@fontsource/geist-mono/400.css'
import '@fontsource/geist-mono/500.css'
import './index.css'
import { installGlobalErrorHandlers } from './utils/errorLogging'

installGlobalErrorHandlers()

createRoot(document.getElementById('root')!).render(
    <App />
)
    