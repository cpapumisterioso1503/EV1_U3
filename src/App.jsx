import { useEffect, useState } from 'react'
import { HashRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import Acceso from './pages/Acceso'
import MiPerfil from './pages/MiPerfil'
import MiMural from './pages/MiMural'
import MisCompaneros from './pages/MisCompaneros'
import Mural from './pages/Mural'
import Perfil from './pages/Perfil'
import Publicaciones from './pages/Publicaciones'
import { guardarPerfilLocal } from './services/seguimiento'
import {
  conectarStream,
  desconectarStream,
  suscribirseTodosMensajes,
} from './services/stream'
import {
  leerNotificaciones,
  marcarNotificacionLeida,
  marcarNotificacionesLeidas,
  guardarNotificacion,
} from './services/notificaciones'

const logoCft = `${import.meta.env.BASE_URL}logo_cft.svg`

const linkNav = ({ isActive }) =>
  `inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors sm:flex-none ${
    isActive
      ? 'bg-cft-durazno/40 text-cft-naranja'
      : 'text-neutral-600 hover:bg-neutral-100 hover:text-cft-carbon'
  }`

// lee el usuario guardado; si el JSON está corrupto devuelve null
function usuarioGuardado() {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

function App() {
  const [usuario, setUsuario] = useState(usuarioGuardado)
  const [errorPerfilLocal, setErrorPerfilLocal] = useState('')
  const [notificaciones, setNotificaciones] = useState(() =>
    usuarioGuardado()
      ? leerNotificaciones(usuarioGuardado().id)
      : [],
  )
  const [notificacionesAbiertas, setNotificacionesAbiertas] = useState(false)

  function actualizarNotificaciones() {
    setNotificaciones(
      usuario?.id ? leerNotificaciones(usuario.id) : [],
    )
  }

  // el canal de tiempo real vive mientras haya sesión: se abre al entrar
  // (o al recargar con sesión guardada) y se cierra al salir
  useEffect(() => {
    if (!usuario) return
    conectarStream()
    const quitarMensajes = suscribirseTodosMensajes((mensaje) => {
      const usuarioActualId = usuario.id

      if (mensaje.type === 'comment:new') {
        const autor =
          mensaje.comment?.author ||
          mensaje.comment?.user ||
          mensaje.comment?.authorUser
        if (
          autor?.id &&
          autor.id !== usuarioActualId &&
          (mensaje.post?.author?.id
            ? mensaje.post.author.id === usuarioActualId
            : !mensaje.post?.author)
        ) {
          guardarNotificacion(usuarioActualId, {
            tipo: 'comentario',
            titulo: 'Nuevo comentario',
            texto: `${autor.name || 'Alguien'} ${autor.lastName || ''} comentó en tu publicación`,
          })
        }
      }

      if (
        mensaje.type === 'reaction:changed' ||
        mensaje.type === 'comment-reaction:changed'
      ) {
        const actor =
          mensaje.user ||
          mensaje.actor ||
          mensaje.reaction?.user ||
          mensaje.commentReaction?.user
        if (actor?.id && actor.id !== usuarioActualId) {
          guardarNotificacion(usuarioActualId, {
            tipo: 'reaccion',
            titulo: 'Nueva reacción',
            texto: `${actor.name || 'Alguien'} ${actor.lastName || ''} reaccionó a tu publicación`,
          })
        }
      }
    })

    const actualizar = (evento) => {
      if (
        !evento.detail?.usuarioId ||
        evento.detail.usuarioId === usuario.id
      ) {
        actualizarNotificaciones()
      }
    }
    window.addEventListener('notificaciones:actualizadas', actualizar)

    return () => {
      quitarMensajes()
      window.removeEventListener('notificaciones:actualizadas', actualizar)
      desconectarStream()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario])

  function entrar(datos) {
    localStorage.setItem('token', datos.token)
    localStorage.setItem('user', JSON.stringify(datos.user))
    setErrorPerfilLocal(guardarPerfilLocal(datos.user) || '')
    setNotificaciones(leerNotificaciones(datos.user.id))
    setUsuario(datos.user)
  }

  function salir() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setErrorPerfilLocal('')
    setNotificaciones([])
    setUsuario(null)
  }

  function actualizarPerfil(cambios) {
    const actualizado = { ...usuario, ...cambios }
    localStorage.setItem('user', JSON.stringify(actualizado))
    setErrorPerfilLocal(guardarPerfilLocal(actualizado) || '')
    setUsuario(actualizado)
  }

  // sin sesión no se puede ver nada de la app: solo la pantalla de acceso
  if (!usuario || !localStorage.getItem('token')) {
    return <Acceso alEntrar={entrar} />
  }

  return (
    <HashRouter>
      <div className="min-h-svh bg-neutral-50 text-cft-carbon">
        <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/80 backdrop-blur-md">
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-2 sm:h-16 sm:flex-nowrap sm:justify-between sm:gap-4 sm:py-0">
            <NavLink to="/" className="flex shrink-0 items-center gap-2.5">
              <img src={logoCft} alt="Logo CFT" className="h-8 w-auto" />
              <span className="text-lg font-bold tracking-tight">MiCompañero</span>
            </NavLink>

            {/* en móvil las rutas bajan a una segunda fila como pestañas;
                en desktop quedan centradas en la misma fila */}
            <div className="order-3 flex w-full items-center justify-center gap-1 pb-1 sm:order-2 sm:w-auto sm:pb-0">
              <NavLink to="/" className={linkNav} end>
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.8}
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
                  />
                </svg>
                Mural CFT
              </NavLink>
              <NavLink to="/mi-mural" className={linkNav}>
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.8}
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 4.5h16.5v15H3.75zM3.75 9.75h16.5M3.75 15h16.5M9 4.5v5.25M15 9.75V15M8.25 15v4.5M14.25 15v4.5"
                  />
                </svg>
                Mi mural
              </NavLink>
              <NavLink to="/mis-companeros" className={linkNav}>
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.8}
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"
                  />
                </svg>
                Mis compañeros
              </NavLink>
              <NavLink to="/mi-perfil" className={linkNav}>
                Mi perfil
              </NavLink>
            </div>

            <div className="order-2 ml-auto flex shrink-0 items-center gap-2 sm:order-3 sm:ml-0 sm:gap-3">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotificacionesAbiertas((abiertas) => !abiertas)
                  }}
                  aria-label="Abrir notificaciones"
                  aria-expanded={notificacionesAbiertas}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 transition-colors hover:border-cft-durazno hover:bg-cft-durazno/20 hover:text-cft-naranja"
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.8}
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"
                    />
                  </svg>
                  {notificaciones.some((notificacion) => !notificacion.leida) && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-cft-coral px-1 text-[10px] font-bold text-white">
                      {notificaciones.filter((notificacion) => !notificacion.leida).length}
                    </span>
                  )}
                </button>

                {notificacionesAbiertas && (
                  <div className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl">
                    <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-4 py-3">
                      <h2 className="font-bold text-cft-carbon">Notificaciones</h2>
                      {notificaciones.some((notificacion) => !notificacion.leida) && (
                        <button
                          type="button"
                          onClick={() => marcarNotificacionesLeidas(usuario.id)}
                          className="text-xs font-semibold text-cft-naranja transition-colors hover:text-cft-coral"
                        >
                          Marcar todas como leídas
                        </button>
                      )}
                    </div>
                    {notificaciones.length > 0 ? (
                      <ul className="max-h-96 overflow-y-auto">
                        {notificaciones.map((notificacion) => (
                          <li
                            key={notificacion.id}
                            className={`flex items-start gap-3 border-b border-neutral-100 px-4 py-3 last:border-b-0 ${
                              notificacion.leida
                                ? 'bg-white'
                                : 'bg-cft-durazno/10'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-cft-carbon">
                                {notificacion.titulo}
                              </p>
                              <p className="mt-0.5 text-sm text-neutral-600">
                                {notificacion.texto}
                              </p>
                            </div>
                            {!notificacion.leida && (
                              <button
                                type="button"
                                onClick={() =>
                                  marcarNotificacionLeida(
                                    usuario.id,
                                    notificacion.id,
                                  )
                                }
                                aria-label={`Marcar como leída: ${notificacion.titulo}`}
                                title="Marcar como leída"
                                className="mt-0.5 shrink-0 rounded-full border border-cft-durazno px-2.5 py-1 text-xs font-semibold text-cft-naranja transition-colors hover:bg-cft-durazno/30"
                              >
                                Leída
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="px-4 py-8 text-center text-sm text-neutral-500">
                        No tienes notificaciones todavía.
                      </p>
                    )}
                  </div>
                )}
              </div>
              <span className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-cft-naranja to-cft-coral text-xs font-bold text-white">
                  {usuario.photo ? (
                    <img
                      src={usuario.photo}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    usuario.name?.[0]?.toUpperCase() || 'U'
                  )}
                </span>
                <span className="hidden max-w-32 truncate text-sm font-medium text-cft-carbon sm:inline">
                  {usuario.name} {usuario.lastName}
                </span>
              </span>
              <button
                type="button"
                onClick={salir}
                aria-label="Cerrar sesión"
                className="flex items-center gap-1.5 rounded-full border border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-cft-carbon"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.8}
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
                  />
                </svg>
                Salir
              </button>
            </div>
          </nav>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-10">
          <Routes>
            <Route
              path="/"
              element={
                <Publicaciones usuario={usuario} alExpirarSesion={salir} />
              }
            />
            <Route
              path="/mi-mural"
              element={
                <MiMural usuario={usuario} alExpirarSesion={salir} />
              }
            />
            <Route
              path="/mi-mural/:id"
              element={
                <Mural usuario={usuario} alExpirarSesion={salir} />
              }
            />
            <Route
              path="/mis-companeros"
              element={
                <MisCompaneros
                  key={usuario.id}
                  usuario={usuario}
                  alExpirarSesion={salir}
                />
              }
            />
            <Route
              path="/mi-perfil"
              element={
                <MiPerfil
                  key={usuario.id}
                  usuario={usuario}
                  errorPerfilLocal={errorPerfilLocal}
                  alActualizarPerfil={actualizarPerfil}
                />
              }
            />
            <Route
              path="/perfil/:id"
              element={<Perfil alExpirarSesion={salir} />}
            />
            <Route
              path="/publicaciones"
              element={<Navigate to="/" replace />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  )
}

export default App
