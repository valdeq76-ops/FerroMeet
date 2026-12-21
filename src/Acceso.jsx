 
import { useState } from 'react'
import './App.css'

export default function Acceso({ onContinuar }) {
  const [nombreFerro, setNombreFerro] = useState('')
  const [edad, setEdad] = useState('')
  const [region, setRegion] = useState('')
  const [redes, setRedes] = useState([])
  const [mensaje, setMensaje] = useState('')

  const opciones = ['Instagram', 'TikTok', 'Facebook', 'YouTube']

  const regiones = [
    'Arica y Parinacota',
    'Tarapacá',
    'Antofagasta',
    'Atacama',
    'Coquimbo',
    'Valparaíso',
    'Metropolitana',
    "O'Higgins",
    'Maule',
    'Ñuble',
    'Biobío',
    'La Araucanía',
    'Los Ríos',
    'Los Lagos',
    'Aysén',
    'Magallanes'
  ]

  function cambiarRed(red) {
    setRedes(actual =>
      actual.includes(red)
        ? actual.filter(item => item !== red)
        : [...actual, red]
    )
  }

  function continuar(e) {
    e.preventDefault()
    setMensaje('')

    if (!nombreFerro.trim() || !edad || !region) {
      setMensaje('Completa todos los campos obligatorios.')
      return
    }

    const perfil = {
      nombre_ferro: nombreFerro.trim(),
      rango_edad: edad,
      region,
      redes_sociales: redes
    }

    onContinuar(perfil)
  }

  return (
    <div className="acceso-page">
      <div className="acceso-panel">
        <div className="acceso-logo">
          🚆 Ferro<span>Meet</span>
        </div>

        <span className="fm-status">
          COMUNIDAD FERROVIARIA DE CHILE
        </span>

        <h1>Bienvenido a bordo.</h1>

        <p className="acceso-subtitle">
          Crea tu identidad ferroviaria y conecta con otros aficionados.
        </p>

        <form onSubmit={continuar}>
          <label>Tu nombre en FerroMeet</label>
          <input
            value={nombreFerro}
            onChange={e => setNombreFerro(e.target.value)}
            placeholder="Ej. Rieles del Sur"
            maxLength={24}
            required
          />

          <label>¿En qué rango de edad estás?</label>
          <select
            value={edad}
            onChange={e => setEdad(e.target.value)}
            required
          >
            <option value="">Seleccionar edad</option>
            <option value="13-15">13 a 15 años</option>
            <option value="16-17">16 a 17 años</option>
            <option value="18+">18 años o más</option>
          </select>

          <p className="acceso-nota">
            Tu rango de edad será privado y no aparecerá públicamente.
          </p>

          <label>¿De qué región eres?</label>
          <select
            value={region}
            onChange={e => setRegion(e.target.value)}
            required
          >
            <option value="">Seleccionar región</option>
            {regiones.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <label>¿Qué redes sociales utilizas?</label>
          <p className="acceso-nota">
            Es opcional. Puedes seleccionar varias.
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

          {mensaje && (
            <p className="acceso-nota" role="alert">
              {mensaje}
            </p>
          )}

          <button className="acceso-submit" type="submit">
            Entrar a FerroMeet →
          </button>
        </form>

        <p className="acceso-footer">
          Al continuar, aceptas respetar las normas de la comunidad FerroMeet.
        </p>
      </div>
    </div>
  )
}
