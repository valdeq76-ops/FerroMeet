 
import { useState, useEffect } from 'react'
import './App.css'
import Mapa from './Mapa'
import { supabase } from './lib/supabase'

const leerGuardado = (clave, inicial) => {
  try {
    const valor = localStorage.getItem(clave)
    return valor ? JSON.parse(valor) : inicial
  } catch {
    return inicial
  }
}

const fotosChile = [
  {
    titulo: 'Tren TerraSur',
    lugar: 'Chile',
    imagen: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Tren_Alameda_Chillan.jpg/800px-Tren_Alameda_Chillan.jpg'
  },
  {
    titulo: 'Locomotora ferroviaria',
    lugar: 'Chile',
    imagen: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Locomotora_a_vapor.jpg/800px-Locomotora_a_vapor.jpg'
  },
  {
    titulo: 'Ferrocarril chileno',
    lugar: 'Chile',
    imagen: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Tren_de_carga_Chile.jpg/800px-Tren_de_carga_Chile.jpg'
  }
]

export default function AppPrincipal() {
  const [seccion, setSeccion] = useState('Inicio')

  // Publicaciones locales
  const [posts, setPosts] = useState(() =>
    leerGuardado('fm_posts', [])
  )
  const [tituloPost, setTituloPost] = useState('')
  const [descripcionPost, setDescripcionPost] = useState('')
  const [lugarPost, setLugarPost] = useState('')
  const [fechaPost, setFechaPost] = useState('')
  const [imagenPost, setImagenPost] = useState('')

  // Clubes conectados a Supabase
  const [clubes, setClubes] = useState([])
  const [mostrarCrearClub, setMostrarCrearClub] = useState(false)
  const [nombreClub, setNombreClub] = useState('')
  const [regionClub, setRegionClub] = useState('')
  const [descripcionClub, setDescripcionClub] = useState('')
  const [busquedaClub, setBusquedaClub] = useState('')
  const [clubSeleccionado, setClubSeleccionado] = useState(null)
  const [cargandoClubes, setCargandoClubes] = useState(true)

  // Juntas conectadas a Supabase
  const [juntas, setJuntas] = useState([])
  const [mostrarFormularioJunta, setMostrarFormularioJunta] = useState(false)
  const [lugarJunta, setLugarJunta] = useState('')
  const [fechaJunta, setFechaJunta] = useState('')
  const [horaJunta, setHoraJunta] = useState('')
  const [servicioJunta, setServicioJunta] = useState('')
  const [verTren, setVerTren] = useState(false)
  const [confirmoLugar, setConfirmoLugar] = useState(false)
  const [cargandoJuntas, setCargandoJuntas] = useState(true)
  const [errorJuntas, setErrorJuntas] = useState('')

  // Colección local
  const [coleccion, setColeccion] = useState(() =>
    leerGuardado('fm_coleccion', [])
  )
  const [mostrarAgregar, setMostrarAgregar] = useState(false)
  const [nombreVehiculo, setNombreVehiculo] = useState('')
  const [tipoVehiculo, setTipoVehiculo] = useState('Locomotora')
  const [empresaVehiculo, setEmpresaVehiculo] = useState('')
  const [numeroVehiculo, setNumeroVehiculo] = useState('')
  const [lugarVehiculo, setLugarVehiculo] = useState('')
  const [fotoVehiculo, setFotoVehiculo] = useState('')

  // Cargar clubes
  async function cargarClubes() {
    setCargandoClubes(true)

    const { data, error } = await supabase
      .from('clubes')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error cargando clubes:', error.message)
    } else {
      setClubes(data || [])
    }

    setCargandoClubes(false)
  }

  // Cargar juntas
  async function cargarJuntas() {
    setCargandoJuntas(true)
    setErrorJuntas('')

    const { data, error } = await supabase
      .from('juntas')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error cargando juntas:', error.message)
      setErrorJuntas('No se pudieron cargar las juntas. Intenta nuevamente.')
    } else {
      setJuntas(data || [])
    }

    setCargandoJuntas(false)
  }

  // Conexión inicial y actualizaciones en tiempo real
  useEffect(() => {
    cargarClubes()
    cargarJuntas()

    const canalClubes = supabase
      .channel('clubes-comunidad')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'clubes'
        },
        () => cargarClubes()
      )
      .subscribe()

    const canalJuntas = supabase
      .channel('juntas-comunidad')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'juntas'
        },
        () => cargarJuntas()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(canalClubes)
      supabase.removeChannel(canalJuntas)
    }
  }, [])

  // Guardar datos locales
  useEffect(() => {
    localStorage.setItem('fm_posts', JSON.stringify(posts))
  }, [posts])

  useEffect(() => {
    localStorage.setItem('fm_coleccion', JSON.stringify(coleccion))
  }, [coleccion])

  // Crear club público
  async function crearClub(e) {
    e.preventDefault()

    if (!nombreClub.trim() || !regionClub || !descripcionClub.trim()) {
      alert('Completa todos los campos.')
      return
    }

    const { error } = await supabase
      .from('clubes')
      .insert({
        nombre: nombreClub.trim(),
        region: regionClub,
        descripcion: descripcionClub.trim(),
        privacidad: 'Público',
        created_by: null
      })

    if (error) {
      console.error(error)
      alert('No se pudo crear el club: ' + error.message)
      return
    }

    setNombreClub('')
    setRegionClub('')
    setDescripcionClub('')
    setMostrarCrearClub(false)

    await cargarClubes()
    alert('¡Club creado y compartido con la comunidad!')
  }

  // Crear junta pública
  async function crearJunta(e) {
    e.preventDefault()

    if (!lugarJunta.trim() || !fechaJunta || !horaJunta) {
      alert('Completa el lugar, la fecha y la hora.')
      return
    }

    if (!confirmoLugar) {
      alert('Debes confirmar que el lugar es público y autorizado.')
      return
    }

    const { error } = await supabase
      .from('juntas')
      .insert({
        created_by: null,
        lugar: lugarJunta.trim(),
        fecha: fechaJunta,
        hora: horaJunta,
        ver_tren: verTren,
        servicio: servicioJunta || 'Sin especificar',
        publica: true,
        lat: null,
        lng: null
      })

    if (error) {
      console.error(error)
      alert('No se pudo crear la junta: ' + error.message)
      return
    }

    setLugarJunta('')
    setFechaJunta('')
    setHoraJunta('')
    setServicioJunta('')
    setVerTren(false)
    setConfirmoLugar(false)
    setMostrarFormularioJunta(false)

    await cargarJuntas()
    alert('¡Junta publicada para toda la comunidad!')
  }

  // Solicitar unirse a una junta
  async function solicitarUnirse(juntaId) {
    const { error } = await supabase
      .from('solicitudes_juntas')
      .insert({
        junta_id: juntaId,
        user_id: null,
        estado: 'pending'
      })

    if (error) {
      console.error(error)
      alert('No se pudo enviar la solicitud: ' + error.message)
      return
    }

    alert('Solicitud enviada.')
  }

  // Crear publicación local
  function publicar(e) {
    e.preventDefault()

    if (!tituloPost.trim() || !descripcionPost.trim()) {
      alert('Escribe un título y una descripción.')
      return
    }

    const nuevaPublicacion = {
      id: Date.now(),
      titulo: tituloPost,
      descripcion: descripcionPost,
      lugar: lugarPost,
      fecha: fechaPost,
      imagen: imagenPost,
      created_at: new Date().toISOString()
    }

    setPosts(prev => [nuevaPublicacion, ...prev])
    setTituloPost('')
    setDescripcionPost('')
    setLugarPost('')
    setFechaPost('')
    setImagenPost('')
    setSeccion('Avistamientos')

    alert('Publicación guardada en este dispositivo.')
  }

  // Agregar vehículo a la colección local
  function agregarVehiculo(e) {
    e.preventDefault()

    if (!nombreVehiculo.trim()) {
      alert('Escribe el nombre del vehículo.')
      return
    }

    const nuevo = {
      id: Date.now(),
      nombre: nombreVehiculo,
      tipo: tipoVehiculo,
      empresa: empresaVehiculo,
      numero: numeroVehiculo,
      lugar: lugarVehiculo,
      foto: fotoVehiculo
    }

    setColeccion(prev => [nuevo, ...prev])
    setNombreVehiculo('')
    setTipoVehiculo('Locomotora')
    setEmpresaVehiculo('')
    setNumeroVehiculo('')
    setLugarVehiculo('')
    setFotoVehiculo('')
    setMostrarAgregar(false)
  }

  const clubesFiltrados = clubes.filter(club =>
    `${club.nombre} ${club.region} ${club.descripcion}`
      .toLowerCase()
      .includes(busquedaClub.toLowerCase())
  )

  const juntasPublicas = juntas.filter(junta => junta.publica !== false)

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <h2>🚆 FerroMeet</h2>
          <p>Comunidad ferroviaria</p>
        </div>

        <nav>
          {[
            'Inicio',
            'Mapa',
            'Avistamientos',
            'Juntas',
            'Clubes',
            'Colección',
            'Perfil'
          ].map(item => (
            <button
              key={item}
              className={seccion === item ? 'activo' : ''}
              onClick={() => setSeccion(item)}
            >
              {item === 'Inicio' && '⌂ '}
              {item === 'Mapa' && '🗺️ '}
              {item === 'Avistamientos' && '📷 '}
              {item === 'Juntas' && '👥 '}
              {item === 'Clubes' && '🚉 '}
              {item === 'Colección' && '🚂 '}
              {item === 'Perfil' && '👤 '}
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span>FerroMeet</span>
          <small>Comunidad abierta</small>
        </div>
      </aside>

      <main className="contenido">
        <header className="topbar">
          <div>
            <h2>{seccion}</h2>
            <p>Conectando aficionados ferroviarios</p>
          </div>
          <button onClick={() => setSeccion('Perfil')}>
            👤 Comunidad
          </button>
        </header>

        {seccion === 'Inicio' && (
          <section className="inicio">
            <div className="hero">
              <div>
                <h1>Bienvenido a FerroMeet</h1>
                <p>
                  Comparte tu pasión por los ferrocarriles,
                  conoce aficionados y descubre la comunidad.
                </p>
                <button onClick={() => setSeccion('Clubes')}>
                  Explorar clubes
                </button>
                <button onClick={() => setSeccion('Juntas')}>
                  Ver juntas
                </button>
              </div>
            </div>

            <div className="estadisticas">
              <article>
                <h3>{clubes.length}</h3>
                <p>Clubes publicados</p>
              </article>
              <article>
                <h3>{juntasPublicas.length}</h3>
                <p>Juntas públicas</p>
              </article>
              <article>
                <h3>{posts.length}</h3>
                <p>Publicaciones locales</p>
              </article>
            </div>

            <h2>Explora FerroMeet</h2>
            <div className="tarjetas">
              <article onClick={() => setSeccion('Clubes')}>
                <h3>🚉 Clubes</h3>
                <p>Descubre comunidades ferroviarias.</p>
              </article>
              <article onClick={() => setSeccion('Juntas')}>
                <h3>👥 Juntas</h3>
                <p>Conoce las juntas de aficionados.</p>
              </article>
              <article onClick={() => setSeccion('Avistamientos')}>
                <h3>📷 Publicaciones</h3>
                <p>Comparte fotografías y experiencias.</p>
              </article>
            </div>

            <h2>Ferrocarriles de Chile</h2>
            <div className="galeria">
              {fotosChile.map((foto, i) => (
                <article key={i}>
                  <img src={foto.imagen} alt={foto.titulo} />
                  <h3>{foto.titulo}</h3>
                  <p>{foto.lugar}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {seccion === 'Mapa' && (
          <section>
            <h1>Mapa ferroviario</h1>
            <p>Explora las ubicaciones compartidas por la comunidad.</p>
            <Mapa
              juntas={juntasPublicas}
              onSeleccionar={() => setSeccion('Juntas')}
            />
          </section>
        )}

        {seccion === 'Juntas' && (
          <section>
            <div className="encabezado-seccion">
              <div>
                <h1>Juntas ferroviarias</h1>
                <p>Encuentra y comparte encuentros de aficionados.</p>
              </div>
              <button onClick={() => setMostrarFormularioJunta(true)}>
                + Crear junta
              </button>
            </div>

            {mostrarFormularioJunta && (
              <form className="formulario" onSubmit={crearJunta}>
                <h2>Nueva junta</h2>

                <label>Lugar público y autorizado</label>
                <input
                  value={lugarJunta}
                  onChange={e => setLugarJunta(e.target.value)}
                  placeholder="Ej: Plaza pública de Talca"
                  required
                />

                <label>Fecha</label>
                <input
                  type="date"
                  value={fechaJunta}
                  onChange={e => setFechaJunta(e.target.value)}
                  required
                />

                <label>Hora</label>
                <input
                  type="time"
                  value={horaJunta}
                  onChange={e => setHoraJunta(e.target.value)}
                  required
                />

                <label>Servicio o actividad</label>
                <input
                  value={servicioJunta}
                  onChange={e => setServicioJunta(e.target.value)}
                  placeholder="Ej: Encuentro de aficionados"
                />

                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={verTren}
                    onChange={e => setVerTren(e.target.checked)}
                  />
                  La actividad contempla observar trenes desde un lugar permitido.
                </label>

                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={confirmoLugar}
                    onChange={e => setConfirmoLugar(e.target.checked)}
                  />
                  Confirmo que el lugar es público y autorizado.
                </label>

                <p className="aviso">
                  Organiza encuentros en espacios públicos autorizados.
                  No ingreses a vías, estaciones cerradas ni terrenos ferroviarios
                  restringidos. Es recomendable asistir acompañado de un adulto
                  de confianza.
                </p>

                <button type="submit">Publicar junta</button>
                <button
                  type="button"
                  onClick={() => setMostrarFormularioJunta(false)}
                >
                  Cancelar
                </button>
              </form>
            )}

            {cargandoJuntas ? (
              <p>Cargando juntas...</p>
            ) : errorJuntas ? (
              <div>
                <p>{errorJuntas}</p>
                <button onClick={cargarJuntas}>Reintentar</button>
              </div>
            ) : juntasPublicas.length === 0 ? (
              <p>Aún no hay juntas publicadas. ¡Puedes crear la primera!</p>
            ) : (
              <div className="tarjetas">
                {juntasPublicas.map(junta => (
                  <article key={junta.id}>
                    <h3>👥 Junta ferroviaria</h3>
                    <p>📍 {junta.lugar}</p>
                    <p>📅 {junta.fecha}</p>
                    <p>🕒 {junta.hora}</p>
                    <p>🚆 {junta.servicio || 'Sin especificar'}</p>
                    <p>
                      {junta.ver_tren
                        ? 'Contempla observación de trenes'
                        : 'Encuentro de aficionados'}
                    </p>
                    <button onClick={() => solicitarUnirse(junta.id)}>
                      Solicitar unirse
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {seccion === 'Clubes' && (
          <section>
            <div className="encabezado-seccion">
              <div>
                <h1>Clubes ferroviarios</h1>
                <p>Conoce y crea comunidades de aficionados.</p>
              </div>
              <button onClick={() => setMostrarCrearClub(true)}>
                + Crear club
              </button>
            </div>

            <input
              className="buscador"
              placeholder="Buscar clubes o regiones..."
              value={busquedaClub}
              onChange={e => setBusquedaClub(e.target.value)}
            />

            {mostrarCrearClub && (
              <form className="formulario" onSubmit={crearClub}>
                <h2>Crear un club</h2>

                <label>Nombre</label>
                <input
                  value={nombreClub}
                  onChange={e => setNombreClub(e.target.value)}
                  placeholder="Nombre del club"
                  required
                />

                <label>Región</label>
                <select
                  value={regionClub}
                  onChange={e => setRegionClub(e.target.value)}
                  required
                >
                  <option value="">Seleccionar región</option>
                  {[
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
                  ].map(region => (
                    <option key={region} value={region}>{region}</option>
                  ))}
                </select>

                <label>Descripción</label>
                <textarea
                  value={descripcionClub}
                  onChange={e => setDescripcionClub(e.target.value)}
                  placeholder="Describe el propósito del club..."
                  required
                />

                <p>Los clubes creados desde esta versión son públicos.</p>

                <button type="submit">Crear club</button>
                <button
                  type="button"
                  onClick={() => setMostrarCrearClub(false)}
                >
                  Cancelar
                </button>
              </form>
            )}

            {cargandoClubes ? (
              <p>Cargando clubes...</p>
            ) : clubesFiltrados.length === 0 ? (
              <p>No hay clubes que coincidan con tu búsqueda.</p>
            ) : (
              <div className="tarjetas">
                {clubesFiltrados.map(club => (
                  <article key={club.id}>
                    <h3>🚉 {club.nombre}</h3>
                    <p>📍 {club.region || 'Región no especificada'}</p>
                    <p>{club.descripcion}</p>
                    <span>Público</span>
                    <button onClick={() => setClubSeleccionado(club)}>
                      Ver club
                    </button>
                  </article>
                ))}
              </div>
            )}

            {clubSeleccionado && (
              <div className="modal">
                <div className="modal-contenido">
                  <button onClick={() => setClubSeleccionado(null)}>
                    ✕
                  </button>
                  <h2>{clubSeleccionado.nombre}</h2>
                  <p>{clubSeleccionado.region}</p>
                  <p>{clubSeleccionado.descripcion}</p>
                  <p>Club público de FerroMeet.</p>
                </div>
              </div>
            )}
          </section>
        )}

        {seccion === 'Avistamientos' && (
          <section>
            <div className="encabezado-seccion">
              <div>
                <h1>Publicaciones</h1>
                <p>Fotografías y experiencias ferroviarias.</p>
              </div>
              <button onClick={() => setSeccion('Publicar')}>
                + Publicar
              </button>
            </div>

            {posts.length === 0 ? (
              <p>Aún no hay publicaciones guardadas en este dispositivo.</p>
            ) : (
              <div className="tarjetas">
                {posts.map(post => (
                  <article key={post.id}>
                    {post.imagen && (
                      <img src={post.imagen} alt={post.titulo} />
                    )}
                    <h3>{post.titulo}</h3>
                    <p>{post.descripcion}</p>
                    <p>{post.lugar}</p>
                    <p>{post.fecha}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {seccion === 'Publicar' && (
          <section>
            <h1>Nueva publicación</h1>
            <form className="formulario" onSubmit={publicar}>
              <label>Título</label>
              <input
                value={tituloPost}
                onChange={e => setTituloPost(e.target.value)}
                required
              />

              <label>Descripción</label>
              <textarea
                value={descripcionPost}
                onChange={e => setDescripcionPost(e.target.value)}
                required
              />

              <label>Lugar</label>
              <input
                value={lugarPost}
                onChange={e => setLugarPost(e.target.value)}
              />

              <label>Fecha</label>
              <input
                type="date"
                value={fechaPost}
                onChange={e => setFechaPost(e.target.value)}
              />

              <label>Enlace de fotografía</label>
              <input
                value={imagenPost}
                onChange={e => setImagenPost(e.target.value)}
                placeholder="https://..."
              />

              <button type="submit">Publicar</button>
            </form>
          </section>
        )}

        {seccion === 'Colección' && (
          <section>
            <div className="encabezado-seccion">
              <div>
                <h1>Mi colección</h1>
                <p>Registra tus vehículos ferroviarios favoritos.</p>
              </div>
              <button onClick={() => setMostrarAgregar(true)}>
                + Agregar vehículo
              </button>
            </div>

            {mostrarAgregar && (
              <form className="formulario" onSubmit={agregarVehiculo}>
                <label>Nombre</label>
                <input
                  value={nombreVehiculo}
                  onChange={e => setNombreVehiculo(e.target.value)}
                  required
                />

                <label>Tipo</label>
                <select
                  value={tipoVehiculo}
                  onChange={e => setTipoVehiculo(e.target.value)}
                >
                  <option>Locomotora</option>
                  <option>Automotor</option>
                  <option>Carro</option>
                  <option>Tren</option>
                  <option>Otro</option>
                </select>

                <label>Empresa</label>
                <input
                  value={empresaVehiculo}
                  onChange={e => setEmpresaVehiculo(e.target.value)}
                />

                <label>Número</label>
                <input
                  value={numeroVehiculo}
                  onChange={e => setNumeroVehiculo(e.target.value)}
                />

                <label>Lugar</label>
                <input
                  value={lugarVehiculo}
                  onChange={e => setLugarVehiculo(e.target.value)}
                />

                <label>Fotografía (enlace)</label>
                <input
                  value={fotoVehiculo}
                  onChange={e => setFotoVehiculo(e.target.value)}
                />

                <button type="submit">Guardar</button>
                <button
                  type="button"
                  onClick={() => setMostrarAgregar(false)}
                >
                  Cancelar
                </button>
              </form>
            )}

            {coleccion.length === 0 ? (
              <p>Tu colección todavía está vacía.</p>
            ) : (
              <div className="tarjetas">
                {coleccion.map(item => (
                  <article key={item.id}>
                    {item.foto && <img src={item.foto} alt={item.nombre} />}
                    <h3>{item.nombre}</h3>
                    <p>{item.tipo}</p>
                    <p>{item.empresa}</p>
                    <p>{item.numero}</p>
                    <p>{item.lugar}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {seccion === 'Perfil' && (
          <section>
            <h1>Comunidad FerroMeet</h1>
            <p>
              Estás navegando como visitante. No necesitas iniciar sesión
              para explorar clubes y juntas públicas.
            </p>
            <p>
              En esta versión todavía no hay perfiles personales ni
              publicaciones compartidas entre dispositivos.
            </p>
          </section>
        )}
      </main>
    </div>
  )
}
