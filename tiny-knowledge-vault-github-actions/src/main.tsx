import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { I18nProvider } from './i18n'
import { restoreFromNativeMirror } from './nativeBackup'

const root = createRoot(document.getElementById('root')!)
// On Android, first recover any edits the WebView had not flushed to disk yet (resolves immediately on the web).
void restoreFromNativeMirror().then(() => root.render(<StrictMode><I18nProvider><App /></I18nProvider></StrictMode>))
