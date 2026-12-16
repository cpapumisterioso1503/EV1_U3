import { HashRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import Inicio from './pages/Inicio'
import MisCompaneros from './pages/MisCompaneros'
import Registrarme from './pages/Registrarme'

const linkNav = ({ isActive }) =>
  `site-nav-link${isActive ? ' site-nav-link-active' : ''}`

function App() {
  return (
    <HashRouter>
      <div className="app-shell">
        <header className="site-header">
          <nav className="site-nav" aria-label="Navegación principal">
            <NavLink to="/" className="brand">
              <span className="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none">
                  <path d="M16 4 27 9v8c0 6-4.7 9.8-11 12C9.7 26.8 5 23 5 17V9l11-5Z" fill="currentColor" />
                  <path d="m10.5 16 3.5 3.5 7.5-8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span>MiCompañero</span>
            </NavLink>
            <div className="site-nav-links">
              <NavLink to="/" className={linkNav} end>
                Inicio
              </NavLink>
              <NavLink to="/mis-companeros" className={linkNav}>
                Mis compañeros
              </NavLink>
              <NavLink to="/registrarme" className={linkNav}>
                Registrarme
              </NavLink>
            </div>
          </nav>
        </header>

        <main className="site-main">
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/mis-companeros" element={<MisCompaneros />} />
            <Route path="/registrarme" element={<Registrarme />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="site-footer">
          <span>Un espacio amable para aprender en comunidad</span>
          <span className="footer-orbit" aria-hidden="true">✦</span>
        </footer>
      </div>
    </HashRouter>
  )
}

export default App
