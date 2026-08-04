import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/*
      HashRouter is used instead of BrowserRouter because the app is deployed
      inside a subdirectory on a Bitrix CMS server (myemirateshome.com).
      Bitrix intercepts ALL requests that don't match real files, including /login,
      /projects etc. — returning its own 404 page.

      HashRouter puts the route after # in the URL (e.g. /#/login), so the
      server only ever receives the base path and Bitrix never intercepts routes.
      No .htaccess or server config needed. Works in any subdirectory automatically.
    */}
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
