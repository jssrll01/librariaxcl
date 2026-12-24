import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { installGuards } from './utils/guards.js'
import './styles.css'

const root = createRoot(document.getElementById('root'))
if (window.top !== window.self) {
  root.render(<p>Libraria cannot run inside another page.</p>)
} else {
  installGuards()
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
      .catch((error) => console.warn('Offline mode is unavailable:', error.message))
  }
  root.render(<React.StrictMode><App /></React.StrictMode>)
}
