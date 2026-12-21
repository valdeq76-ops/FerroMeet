 
import { useState, useEffect } from 'react'
import './App.css'
import Mapa from './Mapa'
import { supabase } from './lib/supabase'

const clubesIniciales = []

const fotosChile = [
  {
    titulo: 'Tren TerraSur',
    lugar: 'Estación Alameda, Santiago',
    imagen: 'https://commons.wikimedia.org/wiki/Special:FilePath/EFE%20UTS-444.jpg',
    autor: 'Thyristorchopper',
    licencia: 'CC BY-SA 3.0',
    enlace: 'https://commons.wikimedia.org/wiki/File:EFE_UTS-444.jpg'
  },
  {
    titulo: 'Locomotora a vapor 709',
    lugar: 'Museo Ferroviario de Santiago',
    imagen: 'https://commons.wikimedia.org/wiki/Special:FilePath/Locomotora_de_vapor_709_de_Ferrocarriles_del_Estado._Museo_Ferroviario_de_Santiago._Chile.jpg',
    autor: 'Carlos Teixidor Cadenas',
    licencia: 'CC BY 4.0',
    enlace: 'https://commons.wikimedia.org/wiki/File:Locomotora_de_vapor_709_de_Ferrocarriles_del_Estado._Museo_Ferroviario_de_Santiago._Chile.jpg'
  },
  {
    titulo: 'Locomotora en Lota',
    lugar: 'Estación Lota, Región del Biobío',
    imagen: 'https://commons.wikimedia.org/wiki/Special:FilePath/Locomotora%20en%20Estaci%C3%B3n%20Lota.jpg',
    autor: 'Trenzando Chile',
    licencia: 'CC BY-SA 2.0',
    enlace: 'https://commons.wikimedia.org/wiki/File:Locomotora_en_Estaci%C3%B3n_Lota.jpg'
  }
]

const leerGuardado = (clave) => {
  try {
    return JSON.parse(localStorage.getItem(clave)) || []
  } catch {
    return []
  }
}

function App() {
  const [seccion, setSeccion] = useState('Inicio')
  const [posts, setPosts] = useState([])
  const [tren, setTren] = useState('')
  const [lugar, setLugar] = useState('')
  const [hora, setHora] = useState('')

  // CLUBES CONECTADOS A SUPABASE
  const [clubes, setClubes] = useState(clubesIniciales)
  const [misClubes, setMisClubes] = useState([])
  const [solicitudes, setSolicitudes] = useState([])
  const [mostrarCrear, setMostrarCrear] = useState(false)
  const [nombreClub, setNombreClub] = useState('')
  const [regionClub, setRegionClub] = useState('Maule')
  const [descripcionClub, setDescripcionClub] = useState('')
  const [privacidadClub, setPrivacidadClub] = useState('Público')
  const [busquedaClub, setBusquedaClub] = useState('')
  const [filtroClub, setFiltroClub] = useState('Todos')
  const [clubSeleccionado, setClubSeleccionado] = useState(null)
  const [cargandoClubes, setCargandoClubes] = useState(true)

  // COLECCIÓN
  const [coleccion, setColeccion] = useState(() => leerGuardado('fm_coleccion'))
  const [mostrarAgregar, setMostrarAgregar] = useState(false)
  const [nombreVehiculo, setNombreVehiculo] = useState('')
  const [tipoVehiculo, setTipoVehiculo] = useState('Locomotora')
  const [empresaVehiculo, setEmpresaVehiculo] = useState('')
  const [numeroVehiculo, setNumeroVehiculo] = useState('')
  const [lugarVehiculo, setLugarVehiculo] = useState('')
  const [fotoVehiculo, setFotoVehiculo] = useState('')

  // JUNTAS
  const [juntas, setJuntas] = useState(() => leerGuardado('fm_juntas'))
  const [juntasUnidas, setJuntasUnidas] = useState(() => leerGuardado('fm_juntas_unidas'))
  const [ubicacionSeleccionada, setUbicacionSeleccionada] = useState(null)
  const [mostrarFormularioJunta, setMostrarFormularioJunta] = useState(false)
  const [verTren, setVerTren] = useState('Sí')
  const [servicioJunta, setServicioJunta] = useState('')
  const [publicaJunta, setPublicaJunta] = useState('Sí')
  const [fechaJunta, setFechaJunta] = useState('')
  const [horaJunta, setHoraJunta] = useState('15:00')
  const [lugarJunta, setLugarJunta] = useState('')
  const [confirmoLugar, setConfirmoLugar] = useState(false)

  // CARGAR COMUNIDADES DESDE SUPABASE
  async function cargarClubes() {
    const { data, error } = await supabase
      .from('clubes')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error cargando comunidades:', error)
      setCargandoClubes(false)
      return
    }

    const comunidades = (data || []).map(club => ({
      ...club,
      miembros: club.miembros ?? 0,
      privacidad: club.privacidad === 'Privado' ? 'Privado' : 'Público'
    }))

    setClubes(comunidades)
    setCargandoClubes(false)
  }

  useEffect(() => {
    cargarClubes()

    const canal = supabase
      .channel('cambios-comunidades')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'clubes'
        },
        () => {
          cargarClubes()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(canal)
    }
  }, [])

  function guardarColeccion(datos) {
    setColeccion(datos)
    localStorage.setItem('fm_coleccion', JSON.stringify(datos))
  }

  function guardarJuntas(datos) {
    setJuntas(datos)
    localStorage.setItem('fm_juntas', JSON.stringify(datos))
  }

  function guardarJuntasUnidas(datos) {
    setJuntasUnidas(datos)
    localStorage.setItem('fm_juntas_unidas', JSON.stringify(datos))
  }

  function publicar(e) {
    e.preventDefault()

    if (!tren.trim() || !lugar.trim() || !hora) {
      alert('Completa el tren, lugar y hora.')
      return
    }

    setPosts([{ id: Date.now(), tren, lugar, hora }, ...posts])
    setTren('')
    setLugar('')
    setHora('')
    setSeccion('Avistamientos')
  }

  // CREAR COMUNIDAD EN SUPABASE
  async function crearClub(e) {
    e.preventDefault()

    if (!nombreClub.trim() || !descripcionClub.trim()) {
      alert('Completa el nombre y la descripción del club.')
      return
    }

    const { data: { user }, error: errorUsuario } =
      await supabase.auth.getUser()

    if (errorUsuario || !user) {
      alert('Debes iniciar sesión para crear una comunidad.')
      setSeccion('Perfil')
      return
    }

    const { data, error } = await supabase
      .from('clubes')
      .insert({
        nombre: nombreClub.trim(),
        region: regionClub,
        descripcion: descripcionClub.trim(),
        privacidad: privacidadClub,
        created_by: user.id
      })
      .select()
      .single()

    if (error) {
      console.error('Error creando comunidad:', error)
      alert('No se pudo crear la comunidad: ' + error.message)
      return
    }

    const nuevoClub = {
      ...data,
      miembros: 1
    }

    setClubes(prev => [nuevoClub, ...prev])
    setMisClubes(prev => [...prev, nuevoClub.id])
    setNombreClub('')
    setDescripcionClub('')
    setMostrarCrear(false)
    setClubSeleccionado(nuevoClub)

    alert('¡Comunidad creada y guardada online!')
  }

  function unirseClub(club) {
    if (club.privacidad === 'Privado') {
      if (!solicitudes.includes(club.id)) {
        setSolicitudes([...solicitudes, club.id])
      }
      return
    }

    if (misClubes.includes(club.id)) return

    setMisClubes([...misClubes, club.id])
    setClubes(clubes.map(c =>
      c.id === club.id ? { ...c, miembros: c.miembros + 1 } : c
    ))
  }

  function salirClub(club) {
    setMisClubes(misClubes.filter(id => id !== club.id))
    setClubes(clubes.map(c =>
      c.id === club.id
        ? { ...c, miembros: Math.max(0, c.miembros - 1) }
        : c
    ))
  }

  function agregarVehiculo(e) {
    e.preventDefault()

    if (!nombreVehiculo.trim()) {
      alert('Escribe el nombre o identificación del vehículo.')
      return
    }

    const nuevo = {
      id: Date.now(),
      nombre: nombreVehiculo.trim(),
      tipo: tipoVehiculo,
      empresa: empresaVehiculo.trim(),
      numero: numeroVehiculo.trim(),
      lugar: lugarVehiculo.trim(),
      foto: fotoVehiculo.trim()
    }

    guardarColeccion([nuevo, ...coleccion])
    setNombreVehiculo('')
    setEmpresaVehiculo('')
    setNumeroVehiculo('')
    setLugarVehiculo('')
    setFotoVehiculo('')
    setMostrarAgregar(false)
  }

  function seleccionarUbicacion(coords) {
    setUbicacionSeleccionada(coords)
    setMostrarFormularioJunta(true)
    setVerTren('Sí')
    setServicioJunta('')
    setPublicaJunta('Sí')
    setFechaJunta('')
    setHoraJunta('15:00')
    setLugarJunta('')
    setConfirmoLugar(false)
  }

  function crearJunta(e) {
    e.preventDefault()

    if (!ubicacionSeleccionada || !fechaJunta || !lugarJunta.trim()) {
      alert('Completa la fecha y el nombre del lugar.')
      return
    }

    if (verTren === 'Sí' && !servicioJunta.trim()) {
      alert('Indica qué servicio esperas observar.')
      return
    }

    if (!confirmoLugar) {
      alert('Confirma que el lugar es público y autorizado.')
      return
    }

    const nueva = {
      id: Date.now(),
      lat: ubicacionSeleccionada.lat,
      lng: ubicacionSeleccionada.lng,
      verTren,
      servicio: verTren === 'Sí' ? servicioJunta.trim() : 'No aplica',
      publica: publicaJunta === 'Sí',
      fecha: fechaJunta,
      hora: horaJunta,
      lugar: lugarJunta.trim()
    }

    guardarJuntas([nueva, ...juntas])
    setMostrarFormularioJunta(false)
    setUbicacionSeleccionada(null)
    setSeccion('Juntas')
    alert('¡Junta creada!')
  }

  function solicitarUnirse(id) {
    if (juntasUnidas.includes(id)) {
      alert('Ya has solicitado unirte a esta junta.')
      return
    }

    guardarJuntasUnidas([...juntasUnidas, id])
    alert('Solicitud registrada en este dispositivo.')
  }

  function eliminarJunta(id) {
    if (!confirm('¿Eliminar esta junta?')) return

    guardarJuntas(juntas.filter(j => j.id !== id))
    guardarJuntasUnidas(juntasUnidas.filter(juntaId => juntaId !== id))
  }

  const menu = [
    { nombre: 'Inicio', icono: '🏠' },
    { nombre: 'Mapa', icono: '🗺️' },
    { nombre: 'Avistamientos', icono: '📍' },
    { nombre: 'Juntas', icono: '🤝' },
    { nombre: 'Clubes', icono: '👥' },
    { nombre: 'Colección', icono: '🚂' },
    { nombre: 'Perfil', icono: '👤' }
  ]

  const clubesFiltrados = clubes.filter(club => {
    const coincideBusqueda =
      (club.nombre || '').toLowerCase().includes(busquedaClub.toLowerCase()) ||
      (club.region || '').toLowerCase().includes(busquedaClub.toLowerCase())

    const coincideFiltro =
      filtroClub === 'Todos' ||
      (filtroClub === 'Mis clubes' && misClubes.includes(club.id)) ||
      (filtroClub === 'Públicos' && club.privacidad === 'Público') ||
      (filtroClub === 'Privados' && club.privacidad === 'Privado')

    return coincideBusqueda && coincideFiltro
  })

  const juntasPublicas = juntas.filter(j => j.publica)

  return (
    <div className="fm-layout">
      <aside className="fm-sidebar">
        <div
          className="fm-logo"
          onClick={() => {
            setSeccion('Inicio')
            setClubSeleccionado(null)
          }}
        >
          🚆 Ferro<span>Meet</span>
        </div>

        <p className="fm-menu-title">MENÚ PRINCIPAL</p>

        <nav>
          {menu.map(item => (
            <button
              key={item.nombre}
              className={`fm-nav-button ${seccion === item.nombre ? 'active' : ''}`}
              onClick={() => {
                setSeccion(item.nombre)
                setClubSeleccionado(null)
              }}
            >
              <span>{item.icono}</span>
              {item.nombre}
            </button>
          ))}
        </nav>

        <div className="fm-sidebar-bottom">
          <p>FERROMEET</p>
          <small>Comunidad ferroviaria de Chile</small>
        </div>
      </aside>

      <main className="fm-main">
        <header className="fm-topbar">
          <div>
            <span className="fm-status">COMUNIDAD FERROVIARIA</span>
            <h2>{clubSeleccionado ? clubSeleccionado.nombre : seccion}</h2>
          </div>
          <button className="fm-login" onClick={() => setSeccion('Perfil')}>
            Mi perfil
          </button>
        </header>

        {/* INICIO */}
        {seccion === 'Inicio' && (
          <section className="fm-home">
            <div className="fm-hero">
              <div className="fm-hero-content">
                <span className="fm-status">BIENVENIDO A FERROMEET</span>
                <h1>
                  El mundo ferroviario,
                  <br />
                  <span>en un solo lugar.</span>
                </h1>
                <p>
                  Una comunidad para quienes disfrutan los trenes,
                  la historia ferroviaria y la fotografía sobre rieles.
                </p>
                <div className="fm-hero-actions">
                  <button className="fm-primary" onClick={() => setSeccion('Avistamientos')}>
                    Explorar publicaciones →
                  </button>
                  <button className="fm-secondary" onClick={() => setSeccion('Mapa')}>
                    Explorar mapa
                  </button>
                </div>
              </div>
            </div>

            <div className="fm-intro-grid">
              <div className="fm-intro-card">
                <span>🚆</span>
                <h2>¿Qué es FerroMeet?</h2>
                <p>
                  FerroMeet es una plataforma creada para reunir a los
                  aficionados al ferrocarril de Chile en un mismo espacio.
                  Busca conectar a personas interesadas en los trenes,
                  sus recorridos, su historia y su fotografía.
                </p>
              </div>

              <div className="fm-intro-card">
                <span>🇨🇱</span>
                <h2>Ferrocarriles de Chile</h2>
                <p>
                  Desde los servicios actuales hasta los antiguos ramales,
                  estaciones y locomotoras que forman parte de la historia
                  ferroviaria de nuestro país.
                </p>
              </div>
            </div>

            <div>
              <h2 className="fm-heading">Descubre FerroMeet</h2>
              <p className="fm-subheading">
                Explora las herramientas disponibles en la comunidad.
              </p>

              <div className="fm-cards">
                {menu.slice(1, 6).map(item => {
                  const descripciones = {
                    Mapa: 'Explora el territorio y consulta el mapa ferroviario.',
                    Avistamientos: 'Comparte trenes que ya hayas observado.',
                    Juntas: 'Encuentra y organiza encuentros ferroviarios.',
                    Clubes: 'Conoce comunidades de aficionados.',
                    Colección: 'Registra el material ferroviario que fotografíes.'
                  }

                  return (
                    <button
                      key={item.nombre}
                      className="fm-card"
                      onClick={() => setSeccion(item.nombre)}
                    >
                      <span>{item.icono}</span>
                      <h3>{item.nombre}</h3>
                      <p>{descripciones[item.nombre]}</p>
                      <small>Explorar →</small>
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <div className="fm-gallery-heading">
                <span className="fm-status">FOTOGRAFÍA FERROVIARIA</span>
                <h2 className="fm-heading">Trenes de Chile</h2>
                <p>Una pequeña muestra del patrimonio y los ferrocarriles chilenos.</p>
              </div>

              <div className="fm-gallery">
                {fotosChile.map(foto => (
                  <article className="fm-photo-card" key={foto.titulo}>
                    <img src={foto.imagen} alt={foto.titulo} loading="lazy" />
                    <div className="fm-photo-info">
                      <h3>{foto.titulo}</h3>
                      <p>📍 {foto.lugar}</p>
                      <div className="fm-photo-credit">
                        <p>Autor: {foto.autor}</p>
                        <p>Licencia: {foto.licencia}</p>
                        <a href={foto.enlace} target="_blank" rel="noreferrer">
                          Ver fuente y atribución
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="fm-home-footer">
              <h2>La comunidad ferroviaria comienza aquí.</h2>
              <p>
                Comparte tu pasión por los trenes y descubre a otros aficionados
                de distintas regiones de Chile.
              </p>
              <button className="fm-primary" onClick={() => setSeccion('Clubes')}>
                Conocer las comunidades →
              </button>
            </div>

            <p className="fm-footer-text">FerroMeet · Comunidad ferroviaria de Chile</p>
          </section>
        )}

        {/* MAPA */}
        {seccion === 'Mapa' && (
          <section>
            <Mapa
              juntas={juntasPublicas}
              onSeleccionarUbicacion={seleccionarUbicacion}
              onUnirseJunta={solicitarUnirse}
              onVerJuntas={() => setSeccion('Juntas')}
              modoJuntas={false}
            />
          </section>
        )}

        {/* JUNTAS */}
        {seccion === 'Juntas' && (
          <section className="fm-section">
            <div className="fm-clubs-heading">
              <div>
                <h1>Juntas ferroviarias</h1>
                <p>Encuentra encuentros organizados por la comunidad.</p>
              </div>
            </div>

            <div className="fm-juntas-map">
              <h2>📍 Organizar una junta</h2>
              <p>
                En el móvil, toca el punto exacto del mapa donde quieres reunirte.
                En PC, puedes usar el clic derecho en la sección Mapa.
              </p>
              <Mapa
                juntas={juntasPublicas}
                modoJuntas={true}
                onSeleccionarUbicacion={seleccionarUbicacion}
                onUnirseJunta={solicitarUnirse}
                onVerJuntas={() => setSeccion('Juntas')}
              />
            </div>

            <div className="fm-clubs-heading">
              <div>
                <h2>Juntas disponibles</h2>
                <p>Selecciona una junta para ver sus detalles y solicitar unirte.</p>
              </div>
            </div>

            {juntasPublicas.length === 0 && (
              <p className="fm-empty">
                Todavía no hay juntas públicas. ¡Puedes crear la primera!
              </p>
            )}

            <div className="fm-juntas-grid">
              {juntasPublicas.map(junta => (
                <article className="fm-junta-card" key={junta.id}>
                  <span className="fm-status">🌐 PÚBLICA</span>
                  <h3>{junta.lugar}</h3>
                  <p>📅 {junta.fecha}</p>
                  <p>🕒 {junta.hora}</p>
                  <p>🚆 ¿Verán trenes?: {junta.verTren}</p>
                  {junta.verTren === 'Sí' && <p>🚉 Servicio: {junta.servicio}</p>}
                  <p>📍 {Number(junta.lat).toFixed(4)}, {Number(junta.lng).toFixed(4)}</p>

                  {juntasUnidas.includes(junta.id) ? (
                    <button className="fm-secondary" disabled>
                      Solicitud registrada
                    </button>
                  ) : (
                    <button className="fm-primary" onClick={() => solicitarUnirse(junta.id)}>
                      Solicitar unirme
                    </button>
                  )}

                  <button
                    className="fm-secondary"
                    onClick={() => setUbicacionSeleccionada({
                      lat: junta.lat,
                      lng: junta.lng
                    })}
                  >
                    Ver ubicación
                  </button>

                  <button className="fm-delete" onClick={() => eliminarJunta(junta.id)}>
                    Eliminar
                  </button>
                </article>
              ))}
            </div>

            {juntas.some(j => !j.publica) && (
              <div className="fm-empty">
                <h3>🔒 Tus juntas privadas</h3>
                <p>Estas juntas solo aparecen en este navegador por ahora.</p>
                {juntas.filter(j => !j.publica).map(junta => (
                  <article key={junta.id}>
                    <strong>{junta.lugar}</strong>
                    <p>{junta.fecha} · {junta.hora}</p>
                    <button className="fm-delete" onClick={() => eliminarJunta(junta.id)}>
                      Eliminar
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* FORMULARIO DE JUNTA */}
        {mostrarFormularioJunta && (
          <div className="fm-modal-overlay">
            <form className="fm-form fm-junta-form" onSubmit={crearJunta}>
              <button
                type="button"
                className="fm-close"
                onClick={() => {
                  setMostrarFormularioJunta(false)
                  setUbicacionSeleccionada(null)
                }}
              >
                ✕
              </button>

              <h1>Crear una junta</h1>
              <p>Has seleccionado un punto en el mapa.</p>

              <div className="fm-location-preview">
                📍 {ubicacionSeleccionada?.lat.toFixed(5)}, {ubicacionSeleccionada?.lng.toFixed(5)}
              </div>

              <label>Nombre del lugar público</label>
              <input
                value={lugarJunta}
                onChange={e => setLugarJunta(e.target.value)}
                placeholder="Ej. Plaza pública, parque..."
                required
              />

              <label>¿Verás algún tren?</label>
              <select value={verTren} onChange={e => setVerTren(e.target.value)}>
                <option>Sí</option>
                <option>No</option>
              </select>

              {verTren === 'Sí' && (
                <>
                  <label>¿Qué servicio ferroviario esperas observar?</label>
                  <input
                    value={servicioJunta}
                    onChange={e => setServicioJunta(e.target.value)}
                    placeholder="Ej. Servicio Santiago–Chillán"
                  />
                  <small>Escribe el servicio según el itinerario oficial. Aún no está conectada la lista de EFE.</small>
                </>
              )}

              <label>¿Quieres hacer la junta pública?</label>
              <select value={publicaJunta} onChange={e => setPublicaJunta(e.target.value)}>
                <option value="Sí">Sí, pública</option>
                <option value="No">No, privada</option>
              </select>

              <label>Fecha</label>
              <input type="date" value={fechaJunta} onChange={e => setFechaJunta(e.target.value)} required />

              <label>Hora</label>
              <input type="time" value={horaJunta} onChange={e => setHoraJunta(e.target.value)} required />

              <label className="fm-confirm-label">
                <input
                  type="checkbox"
                  checked={confirmoLugar}
                  onChange={e => setConfirmoLugar(e.target.checked)}
                />
                Confirmo que es un lugar público y autorizado para reunirse.
              </label>

              <p className="fm-safety-note">
                No uses domicilios particulares, vías, andenes restringidos ni terrenos ferroviarios cerrados.
                Para encuentros con personas que no conoces, prioriza lugares concurridos y ve acompañado
                de un adulto de confianza.
              </p>

              <button className="fm-primary" type="submit">Publicar junta</button>
              <button
                className="fm-secondary"
                type="button"
                onClick={() => {
                  setMostrarFormularioJunta(false)
                  setUbicacionSeleccionada(null)
                }}
              >
                Cancelar
              </button>
            </form>
          </div>
        )}

        {/* AVISTAMIENTOS */}
        {seccion === 'Avistamientos' && (
          <section className="fm-section">
            <h1>Avistamientos ferroviarios</h1>
            <p>Trenes que ya fueron observados por la comunidad.</p>
            <button className="fm-primary" onClick={() => setSeccion('Publicar')}>
              + Nuevo avistamiento
            </button>

            {posts.length === 0 && (
              <p className="fm-empty">Todavía no hay avistamientos publicados.</p>
            )}

            {posts.map(post => (
              <article className="fm-post" key={post.id}>
                <strong>🚂 Usuario de FerroMeet</strong>
                <h3>{post.tren}</h3>
                <p>📍 {post.lugar}</p>
                <p>🕒 {post.hora}</p>
              </article>
            ))}
          </section>
        )}

        {/* PUBLICAR */}
        {seccion === 'Publicar' && (
          <section className="fm-section">
            <h1>Nuevo avistamiento</h1>
            <p>Registra un tren que hayas observado.</p>
            <form className="fm-form" onSubmit={publicar}>
              <input
                placeholder="¿Qué tren pasó?"
                value={tren}
                onChange={e => setTren(e.target.value)}
                required
              />
              <input
                placeholder="¿Dónde pasó?"
                value={lugar}
                onChange={e => setLugar(e.target.value)}
                required
              />
              <label>Hora del avistamiento</label>
              <input type="time" value={hora} onChange={e => setHora(e.target.value)} required />
              <button className="fm-primary" type="submit">Publicar</button>
            </form>
          </section>
        )}

        {/* COLECCIÓN */}
        {seccion === 'Colección' && (
          <section className="fm-section">
            <div className="fm-clubs-heading">
              <div>
                <h1>Mi colección ferroviaria</h1>
                <p>Registra el material ferroviario que has fotografiado.</p>
              </div>
              <button className="fm-primary" onClick={() => setMostrarAgregar(!mostrarAgregar)}>
                + Agregar elemento
              </button>
            </div>

            {mostrarAgregar && (
              <form className="fm-form fm-collection-form" onSubmit={agregarVehiculo}>
                <h2>Agregar a mi colección</h2>

                <label>Tipo de material</label>
                <select value={tipoVehiculo} onChange={e => setTipoVehiculo(e.target.value)}>
                  <option>Locomotora</option>
                  <option>Automotor</option>
                  <option>Coche de pasajeros</option>
                  <option>Carro de carga</option>
                  <option>Otro material ferroviario</option>
                </select>

                <label>Nombre o identificación</label>
                <input
                  value={nombreVehiculo}
                  onChange={e => setNombreVehiculo(e.target.value)}
                  placeholder="Ej. Locomotora EFE..."
                  required
                />

                <label>Número del vehículo (opcional)</label>
                <input
                  value={numeroVehiculo}
                  onChange={e => setNumeroVehiculo(e.target.value)}
                  placeholder="Ej. identificación visible"
                />

                <label>Empresa ferroviaria</label>
                <input
                  value={empresaVehiculo}
                  onChange={e => setEmpresaVehiculo(e.target.value)}
                  placeholder="Ej. EFE"
                />

                <label>Lugar donde lo fotografiaste</label>
                <input
                  value={lugarVehiculo}
                  onChange={e => setLugarVehiculo(e.target.value)}
                  placeholder="Ej. Estación Talca"
                />

                <label>Enlace de fotografía (opcional)</label>
                <input
                  value={fotoVehiculo}
                  onChange={e => setFotoVehiculo(e.target.value)}
                  placeholder="https://..."
                />

                <button className="fm-primary" type="submit">Guardar en mi colección</button>
                <button className="fm-secondary" type="button" onClick={() => setMostrarAgregar(false)}>
                  Cancelar
                </button>
              </form>
            )}

            <div className="fm-collection-grid">
              {coleccion.map(item => (
                <article className="fm-collection-card" key={item.id}>
                  {item.foto && <img src={item.foto} alt={item.nombre} />}
                  <div>
                    <span className="fm-status">{item.tipo}</span>
                    <h3>{item.nombre}</h3>
                    {item.numero && <p>Número: {item.numero}</p>}
                    {item.empresa && <p>Empresa: {item.empresa}</p>}
                    {item.lugar && <p>📍 {item.lugar}</p>}
                    <button
                      className="fm-delete"
                      onClick={() => guardarColeccion(coleccion.filter(c => c.id !== item.id))}
                    >
                      Eliminar de mi colección
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {coleccion.length === 0 && (
              <p className="fm-empty">Tu colección está vacía. Agrega tu primer vehículo ferroviario.</p>
            )}
          </section>
        )}

        {/* CLUBES CONECTADOS */}
        {seccion === 'Clubes' && (
          <section className="fm-section">
            {clubSeleccionado ? (
              <div className="fm-club-detail">
                <button className="fm-back-button" onClick={() => setClubSeleccionado(null)}>
                  ← Volver a los clubes
                </button>

                <div className="fm-club-cover">
                  <span>🚆</span>
                  <div>
                    <span className="fm-status">COMUNIDAD FERROVIARIA</span>
                    <h1>{clubSeleccionado.nombre}</h1>
                  </div>
                </div>

                <div className="fm-club-info">
                  <span>📍 {clubSeleccionado.region}</span>
                  <span>👥 {clubSeleccionado.miembros} miembros</span>
                  <span>{clubSeleccionado.privacidad}</span>
                </div>

                <p>{clubSeleccionado.descripcion}</p>

                {misClubes.includes(clubSeleccionado.id) ? (
                  <button className="fm-secondary" onClick={() => salirClub(clubSeleccionado)}>
                    Salir del club
                  </button>
                ) : solicitudes.includes(clubSeleccionado.id) ? (
                  <button className="fm-secondary" disabled>Solicitud enviada</button>
                ) : (
                  <button className="fm-primary" onClick={() => unirseClub(clubSeleccionado)}>
                    {clubSeleccionado.privacidad === 'Privado' ? 'Solicitar unirse' : 'Unirme al club'}
                  </button>
                )}

                <div className="fm-empty">
                  <h3>Publicaciones del club</h3>
                  <p>Próximamente podrás compartir fotos y conversaciones.</p>
                </div>
              </div>
            ) : (
              <>
                <div className="fm-clubs-heading">
                  <div>
                    <h1>Clubes y comunidades</h1>
                    <p>Encuentra aficionados con tus mismos intereses ferroviarios.</p>
                  </div>
                  <button className="fm-primary" onClick={() => setMostrarCrear(!mostrarCrear)}>
                    + Crear club
                  </button>
                </div>

                {mostrarCrear && (
                  <form className="fm-form fm-create-club" onSubmit={crearClub}>
                    <h2>Crear una comunidad</h2>
                    <label>Nombre del club</label>
                    <input
                      value={nombreClub}
                      onChange={e => setNombreClub(e.target.value)}
                      placeholder="Ej. Amigos del Tren del Maule"
                      required
                    />

                    <label>Región</label>
                    <select value={regionClub} onChange={e => setRegionClub(e.target.value)}>
                      {[
                        'Todo Chile', 'Arica y Parinacota', 'Tarapacá',
                        'Antofagasta', 'Atacama', 'Coquimbo', 'Valparaíso',
                        'Metropolitana', "O'Higgins", 'Maule', 'Ñuble',
                        'Biobío', 'La Araucanía', 'Los Ríos', 'Los Lagos'
                      ].map(region => <option key={region}>{region}</option>)}
                    </select>

                    <label>Descripción</label>
                    <textarea
                      value={descripcionClub}
                      onChange={e => setDescripcionClub(e.target.value)}
                      rows="4"
                      required
                    />

                    <label>Privacidad</label>
                    <select value={privacidadClub} onChange={e => setPrivacidadClub(e.target.value)}>
                      <option value="Público">Público</option>
                      <option value="Privado">Privado</option>
                    </select>

                    <button className="fm-primary" type="submit">Crear comunidad</button>
                    <button className="fm-secondary" type="button" onClick={() => setMostrarCrear(false)}>
                      Cancelar
                    </button>
                  </form>
                )}

                <input
                  className="fm-club-search"
                  placeholder="Buscar clubes por nombre o región..."
                  value={busquedaClub}
                  onChange={e => setBusquedaClub(e.target.value)}
                />

                <div className="fm-club-filters">
                  {['Todos', 'Mis clubes', 'Públicos', 'Privados'].map(filtro => (
                    <button
                      key={filtro}
                      className={filtroClub === filtro ? 'selected' : ''}
                      onClick={() => setFiltroClub(filtro)}
                    >
                      {filtro}
                    </button>
                  ))}
                </div>

                {cargandoClubes ? (
                  <p className="fm-empty">Cargando comunidades...</p>
                ) : (
                  <>
                    <div className="fm-club-grid">
                      {clubesFiltrados.map(club => (
                        <article className="fm-club-card" key={club.id}>
                          <div className="fm-club-card-icon">🚆</div>
                          <div className="fm-club-card-content">
                            <div className="fm-club-tags">
                              <span>{club.privacidad}</span>
                              <span>📍 {club.region}</span>
                            </div>
                            <h3>{club.nombre}</h3>
                            <p>{club.descripcion}</p>
                            <small>👥 {club.miembros} miembros</small>
                            <button className="fm-primary" onClick={() => setClubSeleccionado(club)}>
                              Ver comunidad →
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>

                    {clubesFiltrados.length === 0 && (
                      <div className="fm-empty fm-clubs-empty">
                        <span>🚆</span>
                        <h3>Aún no hay comunidades</h3>
                        <p>
                          No hay clubes que coincidan con tu búsqueda.
                          ¡Puedes crear la primera comunidad de FerroMeet!
                        </p>
                        {!mostrarCrear && (
                          <button className="fm-primary" onClick={() => setMostrarCrear(true)}>
                            + Crear primera comunidad
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </section>
        )}

        {/* PERFIL */}
        {seccion === 'Perfil' && (
          <section className="fm-section">
            <h1>Tu perfil</h1>
            <p>Tu espacio personal dentro de FerroMeet.</p>
            <p className="fm-empty">
              El registro y el inicio de sesión estarán disponibles cuando conectemos las cuentas.
            </p>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
