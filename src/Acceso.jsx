
import { useState } from 'react'
import './App.css'

export default function Acceso({ onContinuar }) {
  const [modo, setModo] = useState('registro')
  const [nombreFerro, setNombreFerro] = useState('')
  const [edad, setEdad] = useState('')
  const [redes, setRedes] = useState([])

  const opciones = ['Instagram', 'TikTok', 'Facebook', 'YouTube']

  function cambiarRed(red) {
    setRedes(actual =>
      actual.includes(red)
        ? actual.filter(item => item !== red)
        : [...actual, red]
    )
  }

  function continuar(e) {
    e.preventDefault()

    if (!nombreFerro.trim()) {
      alert('Escribe tu nombre de usuario.')
      return
    }

    if (modo === 'registro' && !edad) {
      alert('Selecciona tu rango de edad.')
      return
    }

    onContinuar()
  }

  return (
    <div className="acceso-page">
      <div className="acceso-panel">
        <div className="acceso-logo">
          🚆 Ferro<span>Meet</span>
        </div>

        <span className="fm-status">COMUNIDAD FERROVIARIA DE CHILE</span>

        <h1>
          {modo === 'registro'
            ? 'Bienvenido a bordo.'
            : 'Qué bueno verte de nuevo.'}
        </h1>

        <p className="acceso-subtitle">
          {modo === 'registro'
            ? 'Crea tu identidad ferroviaria y conecta con otros aficionados.'
            : 'Ingresa a tu espacio dentro de FerroMeet.'}
        </p>

        <div className="acceso-tabs">
          <button
            className={modo === 'registro' ? 'activo' : ''}
            onClick={() => setModo('registro')}
            type="button"
          >
            Crear cuenta
          </button>

          <button
            className={modo === 'login' ? 'activo' : ''}
            onClick={() => setModo('login')}
            type="button"
          >
            Iniciar sesión
          </button>
        </div>

        <form onSubmit={continuar}>
          <label>Tu nombre en FerroMeet</label>
          <input
            value={nombreFerro}
            onChange={e => setNombreFerro(e.target.value)}
            placeholder="Ej. FerroMaule"
            maxLength={24}
          />

          {modo === 'registro' && (
            <>
              <label>¿En qué rango de edad estás?</label>
              <select
                value={edad}
                onChange={e => setEdad(e.target.value)}
              >
                <option value="">Seleccionar edad</option>
                <option value="13-15">13 a 15 años</option>
                <option value="16-17">16 a 17 años</option>
                <option value="18+">18 años o más</option>
              </select>

              <p className="acceso-nota">
                Tu rango de edad se utilizará para adaptar la experiencia y
                no se mostrará públicamente en tu perfil.
              </p>

              <label>¿Qué redes sociales utilizas?</label>
              <p className="acceso-nota">
                Puedes seleccionar varias. Es completamente opcional.
              </p>

              <div className="acceso-redes">
                {opciones.map(red => (
                  <button
                    type="button"
                    key={red}
                    className={redes.includes(red) ? 'red-activa' : ''}
                    onClick={() => cambiarRed(red)}
                  >
                    <span>{redes.includes(red) ? '✓' : '+'}</span>
                    {red}
                  </button>
                ))}
              </div>
            </>
          )}

          {modo === 'login' && (
            <p className="acceso-nota">
              El inicio de sesión real estará disponible cuando conectemos
              las cuentas de FerroMeet.
            </p>
          )}

          <button className="acceso-submit" type="submit">
            {modo === 'registro'
              ? 'Crear mi perfil →'
              : 'Entrar a FerroMeet →'}
          </button>
        </form>

        <p className="acceso-footer">
          Al continuar, aceptas respetar las normas de la comunidad FerroMeet.
        </p>
      </div>
    </div>
  )
}
