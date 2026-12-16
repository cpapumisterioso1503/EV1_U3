const CLAVE_NOTIFICACIONES = 'notificaciones'
const LIMITE_NOTIFICACIONES = 50

export function claveNotificaciones(usuarioId) {
  return usuarioId
    ? `${CLAVE_NOTIFICACIONES}:${encodeURIComponent(usuarioId)}`
    : null
}

function leerNotificacionesGuardadas(usuarioId) {
  const clave = claveNotificaciones(usuarioId)
  if (!clave) return []

  try {
    const datos = JSON.parse(localStorage.getItem(clave) || '[]')
    return Array.isArray(datos) ? datos : []
  } catch {
    return []
  }
}

export function leerNotificaciones(usuarioId) {
  return leerNotificacionesGuardadas(usuarioId).sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime(),
  )
}

export function guardarNotificacion(usuarioId, notificacion) {
  const clave = claveNotificaciones(usuarioId)
  if (!clave) return false

  const actuales = leerNotificacionesGuardadas(usuarioId)
  const siguiente = [
    { id: crypto.randomUUID(), leida: false, fecha: new Date().toISOString(), ...notificacion },
    ...actuales,
  ].slice(0, LIMITE_NOTIFICACIONES)

  try {
    localStorage.setItem(clave, JSON.stringify(siguiente))
    window.dispatchEvent(
      new CustomEvent('notificaciones:actualizadas', { detail: { usuarioId } }),
    )
    return true
  } catch {
    return false
  }
}

export function marcarNotificacionesLeidas(usuarioId) {
  const clave = claveNotificaciones(usuarioId)
  if (!clave) return

  const actualizadas = leerNotificacionesGuardadas(usuarioId).map(
    (notificacion) => ({ ...notificacion, leida: true }),
  )
  localStorage.setItem(clave, JSON.stringify(actualizadas))
  window.dispatchEvent(
    new CustomEvent('notificaciones:actualizadas', { detail: { usuarioId } }),
  )
}

export function marcarNotificacionLeida(usuarioId, notificacionId) {
  const clave = claveNotificaciones(usuarioId)
  if (!clave) return

  const actualizadas = leerNotificacionesGuardadas(usuarioId).map(
    (notificacion) =>
      notificacion.id === notificacionId
        ? { ...notificacion, leida: true }
        : notificacion,
  )
  localStorage.setItem(clave, JSON.stringify(actualizadas))
  window.dispatchEvent(
    new CustomEvent('notificaciones:actualizadas', { detail: { usuarioId } }),
  )
}
