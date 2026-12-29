/// <reference types="vite/client" />
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import { App } from './App'
import { TypeScalePreview } from './pages/TypeScaleGallery'

const preview = new URLSearchParams(window.location.search).get('preview')

createRoot(document.getElementById('root')!).render(
  <StrictMode>{preview === 'type-scale' ? <TypeScalePreview /> : <App />}</StrictMode>,
)
