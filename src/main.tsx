import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource/fraunces/500.css'
import '@fontsource/fraunces/600.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import './index.css'
import { installGlobalErrorHandlers } from './utils/errorLogging'

installGlobalErrorHandlers()

createRoot(document.getElementById('root')!).render(
    <App />
)
    