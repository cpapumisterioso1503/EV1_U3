# MiCompañero

Frontend en React + Vite para la comunidad de la clase: registro de estudiantes y listado de compañeros. Consume una API REST externa.

## Funcionalidades

- **Inicio** (`/`): página de bienvenida.
- **Mi mural** (`/#/mi-mural`): muestra tus muros y una sección **Mis publicaciones**, filtrada para enseñar únicamente las publicaciones de la cuenta autenticada.
- **Mis compañeros** (`/#/mis-companeros`): busca usuarios autenticados por nombre, apellido o correo (`GET /users/search?q=...`); muestra solo nombre y apellido. Permite seguir y dejar de seguir compañeros, y verlos en una lista privada guardada localmente por cuenta en este navegador.
- **Perfil** (`/#/perfil/:id`): al seleccionar el avatar de un compañero, muestra su nombre y correo usando `GET /users/:id`; conserva el avatar de iniciales actual.
- **Registrarme** (`/#/registrarme`): formulario de registro (`POST /auth/register`); al registrarse guarda `token` y `user` en `localStorage`.

## Instalación

```bash
git clone https://github.com/cayocft/mi-clase-react.git
cd mi-clase-react
npm install
```

## Variables de entorno

Crear un archivo `.env` en la raíz del proyecto:

```env
VITE_API_URL=https://backend-react-fcsl.onrender.com/api-backend
```

## Ejecución

```bash
npm run dev       # desarrollo → http://localhost:5173/
npm run build     # build de producción → dist/
npm run preview   # previsualizar el build
npm run deploy    # publicar en GitHub Pages
```

Deploy: https://cayocft.github.io/mi-clase-react/

## Stack

React 19 · React Router (HashRouter) · Tailwind CSS 4 · Vite 8
