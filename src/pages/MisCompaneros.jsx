import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { claveSeguidos, leerSeguidos } from '../services/seguimiento'
import { guardarNotificacion } from '../services/notificaciones'
import { obtenerUsuarios } from '../services/usuario'

const AVATAR_GRADIENTS = [
  'from-cft-naranja to-cft-coral',
  'from-cft-coral to-cft-durazno',
  'from-cft-carbon to-neutral-500',
  'from-cft-durazno to-cft-naranja',
  'from-cft-naranja to-cft-carbon',
]

function iniciales(usuario) {
  const n = usuario.name?.[0] ?? ''
  const a = usuario.lastName?.[0] ?? ''
  return (n + a).toUpperCase() || '?'
}

function TarjetaCompanero({ usuario, indice, seguido, alAlternarSeguimiento }) {
  const gradiente = AVATAR_GRADIENTS[indice % AVATAR_GRADIENTS.length]

  return (
    <article className="flex flex-col items-center rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-sm transition-shadow hover:shadow-md">
      <Link
        to={`/perfil/${usuario.id}`}
        aria-label={`Ver perfil de ${usuario.name} ${usuario.lastName}`}
        className="rounded-full bg-gradient-to-tr from-cft-durazno via-cft-coral to-cft-naranja p-[3px] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cft-naranja"
      >
        <div
          className={`flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br ${gradiente} text-2xl font-bold text-white ring-4 ring-white`}
        >
          {iniciales(usuario)}
        </div>
      </Link>
      <h2 className="mt-4 text-base font-semibold text-cft-carbon">
        {usuario.name} {usuario.lastName}
      </h2>
      <button
        type="button"
        onClick={() => alAlternarSeguimiento(usuario)}
        className={`mt-4 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
          seguido
            ? 'border border-neutral-300 bg-white text-neutral-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700'
            : 'bg-cft-naranja text-white hover:bg-cft-coral'
        }`}
      >
        {seguido ? 'Dejar de seguir' : 'Seguir'}
      </button>
    </article>
  )
}

function DialogoDejarDeSeguir({ usuario, error, onCancelar, onConfirmar }) {
  const botonCancelar = useRef(null)

  useEffect(() => {
    botonCancelar.current?.focus()

    function manejarTecla(evento) {
      if (evento.key === 'Escape') onCancelar()
    }

    window.addEventListener('keydown', manejarTecla)
    return () => window.removeEventListener('keydown', manejarTecla)
  }, [onCancelar])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-cft-carbon/50 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) onCancelar()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialogo-dejar-seguir-titulo"
        aria-describedby="dialogo-dejar-seguir-descripcion"
        className="w-full max-w-md overflow-hidden rounded-3xl border border-cft-durazno/60 bg-white shadow-2xl"
      >
        <div className="h-2 bg-gradient-to-r from-cft-naranja via-cft-coral to-cft-durazno" />
        <div className="p-6 sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cft-durazno/30 text-cft-naranja">
            <svg
              className="h-7 w-7"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.118a7.5 7.5 0 0 1 15 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.5-1.632Z"
              />
            </svg>
          </div>
          <h2
            id="dialogo-dejar-seguir-titulo"
            className="mt-5 text-center text-xl font-bold text-cft-carbon"
          >
            ¿Dejar de seguir?
          </h2>
          <p
            id="dialogo-dejar-seguir-descripcion"
            className="mt-2 text-center text-sm leading-6 text-neutral-600"
          >
            Ya no seguirás a{' '}
            <span className="font-semibold text-cft-carbon">
              {usuario.name} {usuario.lastName}
            </span>
            . Puedes volver a seguirle cuando quieras.
          </p>
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
            <button
              ref={botonCancelar}
              type="button"
              onClick={onCancelar}
              className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cft-naranja"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={onConfirmar}
              className="rounded-full bg-gradient-to-r from-cft-naranja to-cft-coral px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cft-naranja"
            >
              Sí, dejar de seguir
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

function MisCompaneros({ usuario, alExpirarSesion }) {
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const clave = claveSeguidos(usuario?.id)
  const [estadoSeguidos, setEstadoSeguidos] = useState(() =>
    leerSeguidos(clave),
  )
  const [companeroPendiente, setCompaneroPendiente] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    obtenerUsuarios({ signal: controller.signal })
      .then((resultados) => setUsuarios(resultados))
      .catch((e) => {
        if (controller.signal.aborted) return
        if (e.status === 401) alExpirarSesion?.()
        setError(e.message)
        setUsuarios([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false)
      })

    return () => {
      controller.abort()
    }
  }, [alExpirarSesion])

  const consulta = busqueda.trim().toLowerCase()
  const resultados = usuarios.filter((compañero) => {
    if (compañero.id === usuario?.id) return false
    if (!consulta) return true

    return [
      compañero.name,
      compañero.lastName,
      compañero.email,
      compañero.rut,
    ].some((dato) => String(dato || '').toLowerCase().includes(consulta))
  })
  const idsSeguidos = new Set(
    estadoSeguidos.usuarios.map((seguido) => seguido.id),
  )
  const disponibles = resultados.filter(
    (compañero) => !idsSeguidos.has(compañero.id),
  )
  const seguidosFiltrados = estadoSeguidos.usuarios.filter((seguido) => {
    if (!consulta) return true

    return [
      seguido.name,
      seguido.lastName,
      seguido.email,
      seguido.rut,
    ].some((dato) => String(dato || '').toLowerCase().includes(consulta))
  })

  function guardarSeguidos(usuariosSeguidos) {
    if (!clave) {
      setEstadoSeguidos({
        ...estadoSeguidos,
        error: 'No se pudo identificar tu cuenta para guardar los seguidos',
      })
      return false
    }

    try {
      localStorage.setItem(clave, JSON.stringify(usuariosSeguidos))
      setEstadoSeguidos({ usuarios: usuariosSeguidos, error: null })
      return true
    } catch {
      setEstadoSeguidos({
        ...estadoSeguidos,
        error: 'No se pudo guardar el cambio de seguimiento',
      })
      return false
    }
  }

  function alternarSeguimiento(persona) {
    const seguido = estadoSeguidos.usuarios.some(
      (seguido) => seguido.id === persona.id,
    )
    if (seguido) {
      setCompaneroPendiente(persona)
      return
    }

    const cambioGuardado = guardarSeguidos([
      ...estadoSeguidos.usuarios,
      { id: persona.id, name: persona.name, lastName: persona.lastName },
    ])
    if (cambioGuardado) {
      guardarNotificacion(persona.id, {
        tipo: 'seguimiento',
        titulo: 'Nuevo seguidor',
        texto: `${usuario.name} ${usuario.lastName} empezó a seguirte`,
      })
    }
  }

  function confirmarDejarDeSeguir() {
    if (!companeroPendiente) return

    const usuariosSeguidos = estadoSeguidos.usuarios.filter(
      (seguido) => seguido.id !== companeroPendiente.id,
    )
    if (guardarSeguidos(usuariosSeguidos)) {
      setCompaneroPendiente(null)
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-cft-carbon">
            Mis compañeros
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {cargando
              ? 'Cargando compañeros…'
              : `${disponibles.length} ${disponibles.length === 1 ? 'compañero disponible' : 'compañeros disponibles'}`}
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <svg
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400"
            fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, apellido o correo…"
            className="w-full rounded-full border border-neutral-300 bg-white py-2.5 pr-4 pl-10 text-sm text-cft-carbon placeholder-neutral-400 transition-colors outline-none focus:border-cft-naranja focus:ring-2 focus:ring-cft-naranja/20"
          />
        </div>
      </header>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="font-medium text-red-700">No se pudieron cargar los compañeros</p>
          <p className="mt-1 text-sm text-red-500">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
          >
            Reintentar
          </button>
        </div>
      )}

      {estadoSeguidos.error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {estadoSeguidos.error}
        </p>
      )}

      <section aria-labelledby="seguidos-titulo" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2
              id="seguidos-titulo"
              className="text-xl font-bold tracking-tight text-cft-carbon"
            >
              Personas que sigues
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Lista privada de tu cuenta
            </p>
          </div>
          <span className="rounded-full bg-cft-durazno/40 px-3 py-1 text-sm font-semibold text-cft-carbon">
            {seguidosFiltrados.length}
          </span>
        </div>

        {seguidosFiltrados.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {seguidosFiltrados.map((seguido, indice) => (
              <TarjetaCompanero
                key={seguido.id}
                usuario={seguido}
                indice={indice}
                seguido
                alAlternarSeguimiento={alternarSeguimiento}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-6 text-center">
            <p className="text-sm text-neutral-600">
              Aún no sigues a nadie. Busca compañeros arriba para agregarlos a
              esta lista privada.
            </p>
          </div>
        )}
      </section>

      <section aria-labelledby="disponibles-titulo" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2
              id="disponibles-titulo"
              className="text-xl font-bold tracking-tight text-cft-carbon"
            >
              Compañeros disponibles
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Usuarios que aún no sigues
            </p>
          </div>
          <span className="rounded-full bg-cft-durazno/40 px-3 py-1 text-sm font-semibold text-cft-carbon">
            {disponibles.length}
          </span>
        </div>

      {cargando && !error && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex animate-pulse flex-col items-center rounded-2xl border border-neutral-200 bg-white p-6"
            >
              <div className="h-20 w-20 rounded-full bg-neutral-200" />
              <div className="mt-4 h-4 w-32 rounded bg-neutral-200" />
            </div>
          ))}
        </div>
      )}

      {!cargando && !error && disponibles.length === 0 && (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center">
          <p className="font-medium text-neutral-700">
            {consulta
              ? `Nadie disponible coincide con "${busqueda.trim()}"`
              : 'No hay compañeros disponibles'}
          </p>
        </div>
      )}

      {!cargando && !error && disponibles.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {disponibles.map((u, i) => (
            <TarjetaCompanero
              key={u.id}
              usuario={u}
              indice={i}
              seguido={false}
              alAlternarSeguimiento={alternarSeguimiento}
            />
          ))}
        </div>
      )}
      </section>

      {companeroPendiente && (
        <DialogoDejarDeSeguir
          usuario={companeroPendiente}
          error={estadoSeguidos.error}
          onCancelar={() => setCompaneroPendiente(null)}
          onConfirmar={confirmarDejarDeSeguir}
        />
      )}
    </div>
  )
}

export default MisCompaneros
