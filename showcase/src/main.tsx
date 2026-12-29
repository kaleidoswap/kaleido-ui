/// <reference types="vite/client" />
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import { App } from './App'
import { TypeScalePreview } from './pages/TypeScaleGallery'

// `?type-scale=mobile` turns the opt-in scale on, for any page: an app imports
// the stylesheet once, but here both states have to be on screen.
const params = new URLSearchParams(window.location.search)
const typeScale =
  params.get('type-scale') === 'mobile'
    ? import('kaleido-ui/css/mobile-type?inline').then(({ default: css }) => {
        document.head.append(Object.assign(document.createElement('style'), { textContent: css }))
      })
    : Promise.resolve()

void typeScale.then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>{params.get('preview') === 'type-scale' ? <TypeScalePreview /> : <App />}</StrictMode>,
  ),
)
