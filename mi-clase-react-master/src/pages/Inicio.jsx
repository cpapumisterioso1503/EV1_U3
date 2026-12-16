import { useState } from 'react'
import { Link } from 'react-router-dom'
import { contieneInsultoRacista } from '../utils/moderacion'

const URL_REDIRECCION =
  'https://www.youtube.com/watch?v=nWPaFd_RJlw&pp=ygURaGFoYSBxdWUgZXN0dXBpZG_SBwkJEAgBhyohjO8%3D'

function Inicio() {
  const [mensaje, setMensaje] = useState('')
  const [publicaciones, setPublicaciones] = useState([])

  function publicar(event) {
    event.preventDefault()
    const texto = mensaje.trim()
    if (!texto) return

    if (contieneInsultoRacista(texto)) {
      window.location.assign(URL_REDIRECCION)
      return
    }

    setPublicaciones((actuales) => [
      { id: Date.now(), texto },
      ...actuales,
    ])
    setMensaje('')
  }

  return (
    <div className="home-page">
      <section className="hero-panel">
        <div className="hero-copy">
          <span className="eyebrow"><span className="status-dot" /> Comunidad de la clase</span>
          <h1>
            Aprender juntos
            <span> se siente mejor.</span>
          </h1>
          <p>
            Un rincón luminoso para compartir ideas, hacer preguntas y crecer
            con tus compañeros.
          </p>
          <div className="hero-actions">
            <Link to="/registrarme" className="button button-primary">
              Únete a la comunidad <span aria-hidden="true">↗</span>
            </Link>
            <Link to="/mis-companeros" className="button button-soft">
              Conoce al curso
            </Link>
          </div>
          <div className="community-note">
            <span className="avatar-stack" aria-hidden="true">
              <span>✿</span><span>☀</span><span>〰</span>
            </span>
            <span>Ideas frescas. Buena onda. Aprendizaje compartido.</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-sun" />
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-leaf leaf-one" />
          <div className="art-leaf leaf-two" />
          <div className="art-water">
            <span />
            <span />
            <span />
          </div>
          <div className="art-bubble bubble-one" />
          <div className="art-bubble bubble-two" />
          <div className="art-caption"><span>✦</span> Un buen lugar para crecer</div>
        </div>
      </section>

      <section className="welcome-strip">
        <div className="strip-icon" aria-hidden="true">☼</div>
        <div>
          <h2>Pequeñas ideas, grandes descubrimientos.</h2>
          <p>Pregunta con confianza: aquí aprendemos mejor cuando lo hacemos en equipo.</p>
        </div>
        <span className="strip-sparkle" aria-hidden="true">✧</span>
      </section>

      <section className="community-grid" aria-label="Espacios de la comunidad">
        <article className="info-card card-mint">
          <span className="card-icon" aria-hidden="true">☁</span>
          <span className="card-kicker">01 · Curiosidad</span>
          <h2>Haz preguntas</h2>
          <p>¿Algo no quedó claro? Comparte tu duda y descubre nuevas formas de entenderla.</p>
          <span className="card-decoration" aria-hidden="true">?</span>
        </article>
        <article className="info-card card-blue">
          <span className="card-icon" aria-hidden="true">✳</span>
          <span className="card-kicker">02 · Inspiración</span>
          <h2>Comparte ideas</h2>
          <p>Apuntes, recursos y soluciones: lo que sabes puede ayudar a alguien más.</p>
          <span className="card-decoration" aria-hidden="true">✧</span>
        </article>
        <article className="info-card card-lime">
          <span className="card-icon" aria-hidden="true">◎</span>
          <span className="card-kicker">03 · Comunidad</span>
          <h2>Conecta con tu clase</h2>
          <p>Conoce a tus compañeros y encuentra nuevas personas con quien colaborar.</p>
          <span className="card-decoration" aria-hidden="true">⌁</span>
        </article>
      </section>

      <section className="wall-section" aria-labelledby="wall-title">
        <div className="wall-intro">
          <span className="section-kicker">EL MURO DE LA CLASE</span>
          <h2 id="wall-title">¿Qué tienes en mente?</h2>
          <p>Comparte una idea positiva o una pregunta para el curso.</p>
        </div>
        <form className="post-composer" onSubmit={publicar}>
          <label className="sr-only" htmlFor="post-message">Tu publicación</label>
          <textarea
            id="post-message"
            value={mensaje}
            onChange={(event) => setMensaje(event.target.value)}
            placeholder="Hoy descubrí que..."
            maxLength={500}
            required
          />
          <div className="composer-footer">
            <span>Un espacio respetuoso para toda la comunidad</span>
            <button type="submit" className="button button-primary" disabled={!mensaje.trim()}>
              Publicar <span aria-hidden="true">↗</span>
            </button>
          </div>
        </form>
        <div className="post-list" aria-live="polite">
          {publicaciones.length === 0 ? (
            <p className="empty-wall">Tu publicación aparecerá aquí. ¡Anímate a empezar!</p>
          ) : (
            publicaciones.map((publicacion) => (
              <article className="post-card" key={publicacion.id}>
                <span className="post-avatar" aria-hidden="true">✿</span>
                <div>
                  <p className="post-author">Comunidad <span>· ahora</span></p>
                  <p className="post-text">{publicacion.texto}</p>
                </div>
              </article>
            ))
          )}
        </div>
        <p className="wall-notice">Este muro de demostración guarda las publicaciones solo mientras la página está abierta.</p>
      </section>

      <section className="join-panel">
        <div>
          <span className="section-kicker">TU CLASE, MÁS CERCA</span>
          <h2>¿Te sumas?</h2>
          <p>Regístrate y empieza a compartir con tu comunidad.</p>
        </div>
        <Link to="/registrarme" className="button button-light">
          Crear mi cuenta <span aria-hidden="true">↗</span>
        </Link>
        <span className="join-decoration" aria-hidden="true">✦</span>
      </section>
    </div>
  )
}

export default Inicio
