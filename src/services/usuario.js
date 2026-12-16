const API_URL = import.meta.env.VITE_API_URL

// GET /users/search?q=... → búsqueda autenticada con hasta 20 resultados
export async function buscarUsuarios(consulta, { signal } = {}) {
  const q = consulta.trim()

  if (Array.from(q).length < 2) {
    const error = new Error('Ingresa al menos 2 caracteres para buscar')
    error.status = 400
    throw error
  }

  const token = localStorage.getItem('token')
  if (!token) {
    const error = new Error('Debes iniciar sesión para buscar compañeros')
    error.status = 401
    throw error
  }

  const parametros = new URLSearchParams({ q })
  const respuesta = await fetch(`${API_URL}/users/search?${parametros}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal,
  })
  const datos = await respuesta.json()

  if (!respuesta.ok) {
    const error = new Error(datos.error || 'No se pudieron buscar compañeros')
    error.status = respuesta.status
    throw error
  }

  if (!Array.isArray(datos.users)) {
    throw new Error('La respuesta de búsqueda no tiene un formato válido')
  }

  return datos.users.slice(0, 20).map(({ id, name, lastName }) => ({
    id,
    name,
    lastName,
  }))
}

// GET /users/:id → datos del perfil seleccionado
export async function obtenerPerfilUsuario(id, { signal } = {}) {
  const respuesta = await fetch(
    `${API_URL}/users/${encodeURIComponent(id)}`,
    { signal },
  )
  const datos = await respuesta.json()

  if (!respuesta.ok) {
    const error = new Error(datos.error || 'No se pudo cargar el perfil')
    error.status = respuesta.status
    throw error
  }

  if (!datos.user || typeof datos.user !== 'object') {
    throw new Error('La respuesta del perfil no tiene un formato válido')
  }

  const {
    id: userId,
    name,
    lastName,
    email,
    rut,
    photo,
    bio,
  } = datos.user
  return { id: userId, name, lastName, email, rut, photo, bio }
}

// GET /users → devuelve la lista de usuarios registrados
export async function obtenerUsuarios({ signal } = {}) {
  const respuesta = await fetch(`${API_URL}/users`, { signal })
  const datos = await respuesta.json()

  // fetch no lanza error ante un 4xx/5xx: hay que revisar respuesta.ok a mano
  if (!respuesta.ok) {
    throw new Error('No se pudieron obtener los usuarios')
  }

  return datos.users
}

// POST /auth/login → inicia sesión y devuelve { user, token }
export async function iniciarSesion(credenciales) {
  const respuesta = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credenciales),
  })
  const datos = await respuesta.json()

  if (!respuesta.ok) {
    throw new Error(datos.error || 'No se pudo iniciar sesión')
  }

  return datos
}

// POST /auth/register → crea un usuario y devuelve { user, token }
export async function registrarUsuario(usuario) {
  const respuesta = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }, // avisamos que enviamos JSON
    body: JSON.stringify(usuario), // el body debe viajar como texto
  })
  const datos = await respuesta.json()

  if (!respuesta.ok) {
    throw new Error(datos.error || 'No se pudo registrar el usuario')
  }

  return datos
}
