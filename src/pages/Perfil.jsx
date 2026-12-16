import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { obtenerPerfilUsuario } from '../services/usuario'

function iniciales(usuario) {
  const nombre = usuario.name?.[0] ?? ''
  const apellido = usuario.lastName?.[0] ?? ''
  return (nombre + apellido).toUpperCase() || '?'
}

function Perfil({ alExpirarSesion }) {
  const { id } = useParams()
  const [perfil, setPerfil] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    obtenerPerfilUsuario(id, { signal: controller.signal })
      .then(setPerfil)
      .catch((e) => {
        if (e.name === 'AbortError') return
        if (e.status === 401) alExpirarSesion?.()
        setError(e.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false)
      })

    return () => controller.abort()
  }, [id, alExpirarSesion])

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/mis-companeros"
        className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-cft-naranja transition-colors hover:bg-cft-durazno/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cft-naranja"
      >
        <span aria-hidden="true">←</span>
        Volver a mis compañeros
      </Link>

      {cargando && (
        <div className="animate-pulse rounded-3xl border border-neutral-200 bg-white p-8">
          <div className="mx-auto h-28 w-28 rounded-full bg-neutral-200" />
          <div className="mx-auto mt-5 h-5 w-48 rounded bg-neutral-200" />
          <div className="mx-auto mt-8 h-4 w-64 rounded bg-neutral-100" />
        </div>
      )}

      {!cargando && error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
        >
          <h1 className="text-xl font-bold text-red-700">
            No se pudo cargar el perfil
          </h1>
          <p className="mt-2 text-sm text-red-600">{error}</p>
        </div>
      )}

      {!cargando && !error && perfil && (
        <article className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
          <div className="h-28 bg-gradient-to-r from-cft-durazno via-cft-coral to-cft-naranja" />
          <div className="px-6 pb-8 text-center sm:px-10">
            <div className="-mt-16 inline-flex rounded-full bg-gradient-to-tr from-cft-durazno via-cft-coral to-cft-naranja p-1">
              <div
                role="img"
                aria-label={`Foto de perfil de ${perfil.name} ${perfil.lastName}`}
                className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-cft-naranja to-cft-coral text-3xl font-bold text-white ring-4 ring-white"
              >
                {perfil.photo ? (
                  <img
                    src={perfil.photo}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  iniciales(perfil)
                )}
              </div>
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-cft-naranja">
              Perfil
            </p>
            <h1 className="mt-1 text-2xl font-bold text-cft-carbon">
              {perfil.name} {perfil.lastName}
            </h1>
            {perfil.bio && (
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-neutral-600">
                {perfil.bio}
              </p>
            )}

            <dl className="mx-auto mt-8 max-w-md rounded-2xl bg-neutral-50 px-5 py-4 text-left">
              <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Correo electrónico
              </dt>
              <dd className="mt-1 break-all text-sm font-medium text-cft-carbon">
                {perfil.email || 'No disponible'}
              </dd>
            </dl>
          </div>
        </article>
      )}
    </div>
  )
}

export default Perfil
