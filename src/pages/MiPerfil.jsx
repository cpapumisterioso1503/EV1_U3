import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  claveSeguidos,
  leerAmigos,
  leerSeguidores,
  leerSeguidos,
} from '../services/seguimiento'
import { iniciarSesion } from '../services/usuario'

function iniciales(usuario) {
  const nombre = usuario.name?.[0] ?? ''
  const apellido = usuario.lastName?.[0] ?? ''
  return (nombre + apellido).toUpperCase() || '?'
}

function ListaPersonas({ titulo, usuarios, vacio }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight text-cft-carbon">
          {titulo}
        </h2>
        <span className="rounded-full bg-cft-durazno/40 px-3 py-1 text-sm font-semibold text-cft-carbon">
          {usuarios.length}
        </span>
      </div>

      {usuarios.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {usuarios.map((persona) => (
            <li key={persona.id}>
              <Link
                to={`/perfil/${persona.id}`}
                className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 transition-colors hover:border-cft-durazno hover:bg-cft-durazno/10"
              >
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cft-naranja to-cft-coral text-sm font-bold text-white"
                >
                  {iniciales(persona)}
                </span>
                <span className="text-sm font-semibold text-cft-carbon">
                  {persona.name} {persona.lastName}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed border-neutral-300 bg-white p-5 text-sm text-neutral-600">
          {vacio}
        </p>
      )}
    </section>
  )
}

function MiPerfil({ usuario, errorPerfilLocal, alActualizarPerfil }) {
  const [estadoSeguidos] = useState(() =>
    leerSeguidos(claveSeguidos(usuario?.id)),
  )
  const [estadoSeguidores] = useState(() => leerSeguidores(usuario?.id))
  const [estadoAmigos] = useState(() => leerAmigos(usuario?.id))
  const [editando, setEditando] = useState(false)
  const [rut, setRut] = useState(usuario?.rut || '')
  const [foto, setFoto] = useState(usuario?.photo || '')
  const [biografia, setBiografia] = useState(usuario?.bio || '')
  const [mensaje, setMensaje] = useState('')
  const [rutPassword, setRutPassword] = useState('')
  const [emailPassword, setEmailPassword] = useState('')
  const [passwordVieja, setPasswordVieja] = useState('')
  const [passwordNueva, setPasswordNueva] = useState('')
  const [passwordConfirmacion, setPasswordConfirmacion] = useState('')
  const [mensajePassword, setMensajePassword] = useState('')
  const [enviandoPassword, setEnviandoPassword] = useState(false)

  function seleccionarFoto(evento) {
    const archivo = evento.target.files?.[0]
    if (!archivo) return

    if (!archivo.type.startsWith('image/')) {
      setMensaje('Selecciona un archivo de imagen válido.')
      return
    }
    if (archivo.size > 2 * 1024 * 1024) {
      setMensaje('La imagen no puede superar los 2 MB.')
      return
    }

    const lector = new FileReader()
    lector.onload = () => {
      setFoto(typeof lector.result === 'string' ? lector.result : '')
      setMensaje('')
    }
    lector.readAsDataURL(archivo)
  }

  function cancelarEdicion() {
    setRut(usuario?.rut || '')
    setFoto(usuario?.photo || '')
    setBiografia(usuario?.bio || '')
    setMensaje('')
    setEditando(false)
  }

  function guardarPerfil(e) {
    e.preventDefault()
    const rutNormalizado = rut.trim()
    if (!rutNormalizado) {
      setMensaje('El RUT no puede quedar vacío.')
      return
    }

    alActualizarPerfil?.({
      rut: rutNormalizado,
      photo: foto,
      bio: biografia.trim().slice(0, 200),
    })
    setMensaje('Perfil actualizado correctamente.')
    setEditando(false)
  }

  async function cambiarPassword(e) {
    e.preventDefault()
    setMensajePassword('')

    if (rutPassword.trim() !== (usuario.rut || '').trim()) {
      setMensajePassword('El RUT ingresado no coincide con el de tu cuenta.')
      return
    }
    if (emailPassword.trim().toLowerCase() !== (usuario.email || '').toLowerCase()) {
      setMensajePassword('El correo ingresado no coincide con el de tu cuenta.')
      return
    }
    if (!passwordVieja) {
      setMensajePassword('Ingresa tu contraseña actual.')
      return
    }
    if (passwordNueva.length < 6) {
      setMensajePassword('La nueva contraseña debe tener al menos 6 caracteres.')
      return
    }
    if (passwordNueva !== passwordConfirmacion) {
      setMensajePassword('Las contraseñas nuevas no coinciden.')
      return
    }
    if (passwordNueva === passwordVieja) {
      setMensajePassword('La nueva contraseña debe ser diferente de la actual.')
      return
    }

    setEnviandoPassword(true)
    try {
      await iniciarSesion({
        email: emailPassword.trim(),
        password: passwordVieja,
      })
      setMensajePassword(
        'Tu contraseña actual fue verificada, pero el backend aún no tiene habilitada la ruta para cambiarla.',
      )
      setPasswordVieja('')
      setPasswordNueva('')
      setPasswordConfirmacion('')
    } catch (error) {
      setMensajePassword(error.message || 'No se pudo verificar la contraseña actual.')
    } finally {
      setEnviandoPassword(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cft-naranja">
          Mi cuenta
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-cft-carbon">
          Mi perfil
        </h1>
      </header>

      <article className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
        <div className="h-28 bg-gradient-to-r from-cft-durazno via-cft-coral to-cft-naranja" />
        <div className="px-6 pb-8 sm:px-10">
          <div className="-mt-14 flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-cft-naranja to-cft-coral text-3xl font-bold text-white ring-4 ring-white">
            {foto ? (
              <img
                src={foto}
                alt={`Foto de perfil de ${usuario.name} ${usuario.lastName}`}
                className="h-full w-full object-cover"
              />
            ) : (
              iniciales(usuario)
            )}
          </div>
          <h2 className="mt-4 text-2xl font-bold text-cft-carbon">
            {usuario.name} {usuario.lastName}
          </h2>
          {usuario.bio && !editando && (
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600">
              {usuario.bio}
            </p>
          )}

          {editando ? (
            <form onSubmit={guardarPerfil} className="mt-6 space-y-5">
              <div>
                <label htmlFor="perfil-foto" className="mb-1.5 block text-sm font-medium text-neutral-700">
                  Foto de perfil
                </label>
                <input
                  id="perfil-foto"
                  type="file"
                  accept="image/*"
                  onChange={seleccionarFoto}
                  className="block w-full text-sm text-neutral-600 file:mr-4 file:rounded-lg file:border-0 file:bg-cft-durazno/40 file:px-4 file:py-2 file:font-semibold file:text-cft-carbon hover:file:bg-cft-durazno/60"
                />
                <p className="mt-1 text-xs text-neutral-400">
                  JPG, PNG u otra imagen, máximo 2 MB.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="perfil-rut" className="mb-1.5 block text-sm font-medium text-neutral-700">
                    RUT
                  </label>
                  <input
                    id="perfil-rut"
                    type="text"
                    value={rut}
                    onChange={(e) => setRut(e.target.value)}
                    placeholder="12.345.678-9"
                    className="w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm text-cft-carbon outline-none focus:border-cft-naranja focus:bg-white focus:ring-2 focus:ring-cft-naranja/20"
                  />
                </div>
                <div>
                  <span className="mb-1.5 block text-sm font-medium text-neutral-700">
                    Correo electrónico
                  </span>
                  <p className="break-all rounded-xl border border-neutral-200 bg-neutral-100 px-3.5 py-2.5 text-sm text-neutral-500">
                    {usuario.email || 'No disponible'}
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="perfil-biografia" className="mb-1.5 block text-sm font-medium text-neutral-700">
                  Biografía corta
                </label>
                <textarea
                  id="perfil-biografia"
                  rows={3}
                  maxLength={200}
                  value={biografia}
                  onChange={(e) => setBiografia(e.target.value)}
                  placeholder="Cuéntanos algo breve sobre ti..."
                  className="w-full resize-none rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm text-cft-carbon outline-none focus:border-cft-naranja focus:bg-white focus:ring-2 focus:ring-cft-naranja/20"
                />
                <p className="mt-1 text-right text-xs text-neutral-400">
                  {biografia.length}/200
                </p>
              </div>

              {mensaje && (
                <p role="alert" className="rounded-xl border border-cft-coral/40 bg-cft-durazno/20 px-4 py-3 text-sm text-cft-carbon">
                  {mensaje}
                </p>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="rounded-xl bg-cft-naranja px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cft-coral"
                >
                  Guardar cambios
                </button>
                <button
                  type="button"
                  onClick={cancelarEdicion}
                  className="rounded-xl border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50"
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <div>
              <dl className="mt-6 grid gap-4 rounded-2xl bg-neutral-50 p-5 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    RUT
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-cft-carbon">
                    {usuario.rut || 'No disponible'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    Correo electrónico
                  </dt>
                  <dd className="mt-1 break-all text-sm font-medium text-cft-carbon">
                    {usuario.email || 'No disponible'}
                  </dd>
                </div>
              </dl>
              {mensaje && (
                <p role="status" className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                  {mensaje}
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  setMensaje('')
                  setEditando(true)
                }}
                className="mt-5 rounded-xl bg-cft-naranja px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cft-coral"
              >
                Editar perfil
              </button>
            </div>
          )}
        </div>
      </article>

      {(errorPerfilLocal ||
        estadoSeguidos.error ||
        estadoSeguidores.error ||
        estadoAmigos.error) && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorPerfilLocal ||
            [estadoSeguidos.error, estadoSeguidores.error, estadoAmigos.error]
              .filter(Boolean)
              .join('. ')}
        </p>
      )}

      <ListaPersonas
        titulo="Amigos"
        usuarios={estadoAmigos.usuarios}
        vacio="Aún no tienes amigos. Dos personas se consideran amigas cuando se siguen mutuamente."
      />

      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cft-naranja">
            Seguridad
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-cft-carbon">
            Cambiar contraseña
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            Confirma tus datos y la contraseña actual para solicitar el cambio.
          </p>
        </div>

        <form onSubmit={cambiarPassword} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="password-rut" className="mb-1.5 block text-sm font-medium text-neutral-700">
                RUT
              </label>
              <input
                id="password-rut"
                type="text"
                value={rutPassword}
                onChange={(e) => setRutPassword(e.target.value)}
                placeholder="12.345.678-9"
                autoComplete="off"
                className="w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm text-cft-carbon outline-none placeholder:text-neutral-400 focus:border-cft-naranja focus:bg-white focus:ring-2 focus:ring-cft-naranja/20"
                required
              />
            </div>
            <div>
              <label htmlFor="password-email" className="mb-1.5 block text-sm font-medium text-neutral-700">
                Correo electrónico
              </label>
              <input
                id="password-email"
                type="email"
                value={emailPassword}
                onChange={(e) => setEmailPassword(e.target.value)}
                autoComplete="email"
                className="w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm text-cft-carbon outline-none placeholder:text-neutral-400 focus:border-cft-naranja focus:bg-white focus:ring-2 focus:ring-cft-naranja/20"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="password-vieja" className="mb-1.5 block text-sm font-medium text-neutral-700">
              Contraseña actual
            </label>
            <input
              id="password-vieja"
              type="password"
              value={passwordVieja}
              onChange={(e) => setPasswordVieja(e.target.value)}
              autoComplete="current-password"
              className="w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm text-cft-carbon outline-none placeholder:text-neutral-400 focus:border-cft-naranja focus:bg-white focus:ring-2 focus:ring-cft-naranja/20"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="password-nueva" className="mb-1.5 block text-sm font-medium text-neutral-700">
                Nueva contraseña
              </label>
              <input
                id="password-nueva"
                type="password"
                value={passwordNueva}
                onChange={(e) => setPasswordNueva(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                autoComplete="new-password"
                minLength={6}
                className="w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm text-cft-carbon outline-none placeholder:text-neutral-400 focus:border-cft-naranja focus:bg-white focus:ring-2 focus:ring-cft-naranja/20"
                required
              />
            </div>
            <div>
              <label htmlFor="password-confirmacion" className="mb-1.5 block text-sm font-medium text-neutral-700">
                Confirmar contraseña
              </label>
              <input
                id="password-confirmacion"
                type="password"
                value={passwordConfirmacion}
                onChange={(e) => setPasswordConfirmacion(e.target.value)}
                placeholder="Repite la nueva contraseña"
                autoComplete="new-password"
                minLength={6}
                className="w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm text-cft-carbon outline-none placeholder:text-neutral-400 focus:border-cft-naranja focus:bg-white focus:ring-2 focus:ring-cft-naranja/20"
                required
              />
            </div>
          </div>

          {mensajePassword && (
            <p
              role="alert"
              className="rounded-xl border border-cft-coral/40 bg-cft-durazno/20 px-4 py-3 text-sm text-cft-carbon"
            >
              {mensajePassword}
            </p>
          )}

          <button
            type="submit"
            disabled={enviandoPassword}
            className="rounded-xl bg-cft-naranja px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cft-coral disabled:cursor-wait disabled:opacity-60"
          >
            {enviandoPassword ? 'Verificando…' : 'Cambiar contraseña'}
          </button>
        </form>
      </section>

      <p className="rounded-2xl bg-cft-durazno/20 px-4 py-3 text-sm text-neutral-700">
        Los seguimientos se guardan en este navegador y no se sincronizan entre
        dispositivos. Para identificar a tus seguidores, sus cuentas también
        deben iniciar sesión en este navegador.
      </p>

      <ListaPersonas
        titulo="Personas que te siguen"
        usuarios={estadoSeguidores.usuarios}
        vacio="Aún no hay seguidores registrados en este navegador."
      />
      <ListaPersonas
        titulo="Personas que sigues"
        usuarios={estadoSeguidos.usuarios}
        vacio="Aún no sigues a nadie. Encuentra compañeros para agregarlos a tu lista."
      />
    </div>
  )
}

export default MiPerfil
