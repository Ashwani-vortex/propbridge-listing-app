import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* basename={import.meta.env.BASE_URL} ensures React Router works correctly
        when the app is deployed under a subdirectory (e.g. /jenkins-automation/preview-...).
        Vite sets BASE_URL from the `base` config in vite.config.js. */}
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
