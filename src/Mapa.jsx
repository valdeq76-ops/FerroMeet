  
import { useState, useEffect } from 'react'
import {
  MapContainer,
  TileLayer,
  LayersControl,
  useMap,
  useMapEvents,
  CircleMarker,
  Popup
} from 'react-leaflet'

import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Corrige los iconos predeterminados de Leaflet
delete L.Icon.Default.prototype._getIconUrl

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png'
})

function ActualizarMapa({ centro, zoom }) {
  const map = useMap()

  useEffect(() => {
    map.setView(centro, zoom)
    setTimeout(() => map.invalidateSize(), 200)
  }, [centro, zoom, map])

  return null
}

function InteraccionesMapa({
  modoJuntas,
  esMovil,
  onSeleccionar,
  setMenu
}) {
  useMapEvents({
    click(e) {
      if (modoJuntas && esMovil) {
        onSeleccionar({
          lat: e.latlng.lat,
          lng: e.latlng.lng
        })
        setMenu(null)
      }
    },

    contextmenu(e) {
      e.originalEvent.preventDefault()

      if (!esMovil && modoJuntas) {
        setMenu({
          lat: e.latlng.lat,
          lng: e.latlng.lng
        })
      }
    }
  })

  return null
}

export default function Mapa({
  juntas = [],
  modoJuntas = false,
  onSeleccionarUbicacion = () => {},
  onUnirseJunta = () => {},
  onVerJuntas = () => {},
  centrarEn = null
}) {
  const [region, setRegion] = useState('Chile')
  const [esMovil, setEsMovil] = useState(false)
  const [menu, setMenu] = useState(null)

  useEffect(() => {
    const consulta = window.matchMedia('(pointer: coarse)')
    const actualizar = () => setEsMovil(consulta.matches)

    actualizar()
    consulta.addEventListener('change', actualizar)

    return () => consulta.removeEventListener('change', actualizar)
  }, [])

  const regiones = {
    Chile: [-35.5, -71],
    Arica: [-18.48, -70.32],
    Tarapaca: [-20.21, -70.14],
    Antofagasta: [-23.65, -70.4],
    Atacama: [-27.37, -70.33],
    Coquimbo: [-29.95, -71.34],
    Valparaiso: [-33.05, -71.62],
    Metropolitana: [-33.45, -70.66],
    OHiggins: [-34.17, -70.74],
    Maule: [-35.43, -71.66],
    Nuble: [-36.61, -72.1],
    Biobio: [-36.83, -73.05],
    Araucania: [-38.74, -72.6],
    LosRios: [-39.81, -73.25],
    LosLagos: [-41.47, -72.94]
  }

  const nombres = {
    Chile: 'Todo Chile',
    Arica: 'Arica y Parinacota',
    Tarapaca: 'Tarapacá',
    Antofagasta: 'Antofagasta',
    Atacama: 'Atacama',
    Coquimbo: 'Coquimbo',
    Valparaiso: 'Valparaíso',
    Metropolitana: 'Metropolitana',
    OHiggins: "O'Higgins",
    Maule: 'Maule',
    Nuble: 'Ñuble',
    Biobio: 'Biobío',
    Araucania: 'La Araucanía',
    LosRios: 'Los Ríos',
    LosLagos: 'Los Lagos'
  }

  const centro = centrarEn
    ? [centrarEn.lat, centrarEn.lng]
    : regiones[region]

  const zoom = centrarEn ? 14 : region === 'Chile' ? 4 : 8

  function crearDesdeMenu() {
    if (!menu) return

    onSeleccionarUbicacion({
      lat: menu.lat,
      lng: menu.lng
    })

    setMenu(null)
  }

  return (
    <div className="map-page">
      <div className="map-header">
        <div>
          <h1>{modoJuntas ? 'Juntas ferroviarias' : 'Mapa ferroviario'}</h1>
          <p>
            {modoJuntas
              ? esMovil
                ? 'Toca el lugar donde quieres organizar una junta.'
                : 'Haz clic derecho sobre el mapa para ver las opciones.'
              : 'Explora la geografía ferroviaria de Chile.'}
          </p>
        </div>

        <select
          value={region}
          onChange={e => setRegion(e.target.value)}
        >
          {Object.keys(regiones).map(nombre => (
            <option key={nombre} value={nombre}>
              {nombres[nombre]}
            </option>
          ))}
        </select>
      </div>

      {modoJuntas && (
        <p className="fm-map-help">
          {esMovil
            ? '📍 Toca el punto donde quieres reunirte.'
            : '🖱️ Clic derecho para crear una junta o consultar las existentes.'}
        </p>
      )}

      <MapContainer
        center={centro}
        zoom={zoom}
        minZoom={4}
        maxZoom={19}
        scrollWheelZoom={true}
        className="ferromeet-map"
        style={{
          height: '600px',
          width: '100%',
          minHeight: '400px',
          background: '#e5e7eb'
        }}
      >
        <ActualizarMapa centro={centro} zoom={zoom} />

        <InteraccionesMapa
          modoJuntas={modoJuntas}
          esMovil={esMovil}
          onSeleccionar={onSeleccionarUbicacion}
          setMenu={setMenu}
        />

        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="Mapa estándar">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
            />
          </LayersControl.BaseLayer>

          <LayersControl.BaseLayer name="Mapa físico">
            <TileLayer
              attribution="Map data: OpenStreetMap contributors"
              url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
              maxZoom={17}
            />
          </LayersControl.BaseLayer>

          <LayersControl.Overlay checked name="Infraestructura ferroviaria">
            <TileLayer
              attribution="Map data © OpenStreetMap contributors | OpenRailwayMap"
              url="https://{s}.tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png"
              subdomains="abc"
              maxZoom={19}
            />
          </LayersControl.Overlay>
        </LayersControl>

        {juntas.map(junta => (
          <CircleMarker
            key={junta.id}
            center={[junta.lat, junta.lng]}
            radius={9}
            pathOptions={{
              color: '#ffffff',
              fillColor: '#168cff',
              fillOpacity: 0.95,
              weight: 2
            }}
          >
            <Popup>
              <strong>🤝 Junta FerroMeet</strong>
              <p>{junta.lugar}</p>
              <p>📅 {junta.fecha}</p>
              <p>🕒 {junta.hora}</p>
              <p>¿Verán trenes?: {junta.verTren}</p>

              {junta.verTren === 'Sí' && (
                <p>🚆 {junta.servicio}</p>
              )}

              <button
                className="fm-map-popup-button"
                onClick={() => onUnirseJunta(junta.id)}
              >
                Solicitar unirse
              </button>
            </Popup>
          </CircleMarker>
        ))}

        {menu && (
          <Popup
            position={[menu.lat, menu.lng]}
            eventHandlers={{
              remove: () => setMenu(null)
            }}
          >
            <div className="fm-context-menu">
              <strong>📍 Punto seleccionado</strong>

              <button onClick={crearDesdeMenu}>
                ➕ Crear junta aquí
              </button>

              <button
                onClick={() => {
                  setMenu(null)
                  onVerJuntas()
                }}
              >
                👥 Ver juntas y unirse
              </button>
            </div>
          </Popup>
        )}
      </MapContainer>
    </div>
  )
}
