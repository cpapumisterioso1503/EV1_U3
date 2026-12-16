const CLAVE_SEGUIDOS = 'usuarios-seguidos'
const CLAVE_PERFIL = 'perfil-usuario'

export function claveSeguidos(usuarioId) {
  return usuarioId
    ? `${CLAVE_SEGUIDOS}:${encodeURIComponent(usuarioId)}`
    : null
}

function clavePerfil(usuarioId) {
  return usuarioId
    ? `${CLAVE_PERFIL}:${encodeURIComponent(usuarioId)}`
    : null
}

function esListaDeUsuarios(usuarios) {
  return (
    Array.isArray(usuarios) &&
    usuarios.every(
      (usuario) =>
        usuario &&
        typeof usuario.id === 'string' &&
        typeof usuario.name === 'string' &&
        typeof usuario.lastName === 'string',
    )
  )
}

export function leerSeguidos(clave) {
  if (!clave) {
    return {
      usuarios: [],
      error: 'No se pudo identificar tu cuenta para cargar los seguidos',
    }
  }

  try {
    const guardados = localStorage.getItem(clave)
    if (!guardados) return { usuarios: [], error: null }

    const usuarios = JSON.parse(guardados)
    if (!esListaDeUsuarios(usuarios)) {
      return {
        usuarios: [],
        error: 'Los datos de seguimiento guardados no son válidos',
      }
    }

    return { usuarios, error: null }
  } catch {
    return {
      usuarios: [],
      error: 'No se pudieron leer los seguimientos guardados',
    }
  }
}

export function guardarPerfilLocal(usuario) {
  const clave = clavePerfil(usuario?.id)
  if (!clave) return 'No se pudo identificar tu cuenta para guardar el perfil'

  try {
    const perfil = {
      id: usuario.id,
      name: usuario.name,
      lastName: usuario.lastName,
    }
    localStorage.setItem(clave, JSON.stringify(perfil))
    return null
  } catch (error) {
    return `No se pudo guardar tu perfil para identificar seguidores: ${error.message}`
  }
}

export function leerSeguidores(usuarioId) {
  const claveObjetivo = claveSeguidos(usuarioId)
  if (!claveObjetivo) {
    return {
      usuarios: [],
      error: 'No se pudo identificar tu cuenta para cargar tus seguidores',
    }
  }

  const seguidores = []

  try {
    for (let indice = 0; indice < localStorage.length; indice += 1) {
      const clave = localStorage.key(indice)
      if (!clave?.startsWith(`${CLAVE_SEGUIDOS}:`) || clave === claveObjetivo) {
        continue
      }

      const datos = localStorage.getItem(clave)
      if (!datos) continue

      const seguidos = JSON.parse(datos)
      if (!esListaDeUsuarios(seguidos)) {
        return {
          usuarios: [],
          error: 'Los datos de seguimiento guardados no son válidos',
        }
      }

      if (!seguidos.some((seguido) => seguido.id === usuarioId)) continue

      const idSeguidor = decodeURIComponent(
        clave.slice(`${CLAVE_SEGUIDOS}:`.length),
      )
      const perfilGuardado = localStorage.getItem(clavePerfil(idSeguidor))
      if (!perfilGuardado) continue

      const perfil = JSON.parse(perfilGuardado)
      if (
        typeof perfil.id === 'string' &&
        perfil.id === idSeguidor &&
        typeof perfil.name === 'string' &&
        typeof perfil.lastName === 'string'
      ) {
        seguidores.push({
          id: perfil.id,
          name: perfil.name,
          lastName: perfil.lastName,
        })
      }
    }

    return { usuarios: seguidores, error: null }
  } catch {
    return {
      usuarios: [],
      error: 'No se pudieron leer los seguidores guardados en este navegador',
    }
  }
}

export function leerAmigos(usuarioId) {
  const estadoSeguidos = leerSeguidos(claveSeguidos(usuarioId))
  const estadoSeguidores = leerSeguidores(usuarioId)
  const idsSeguidores = new Set(
    estadoSeguidores.usuarios.map((seguidor) => seguidor.id),
  )

  return {
    usuarios: estadoSeguidos.usuarios.filter((seguido) =>
      idsSeguidores.has(seguido.id),
    ),
    error:
      estadoSeguidos.error ||
      estadoSeguidores.error ||
      null,
  }
}
