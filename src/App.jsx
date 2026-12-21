 
import { useState } from 'react'
import Acceso from './Acceso'
import AppPrincipal from './AppPrincipal'

export default function App() {
  const [perfil, setPerfil] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('fm_perfil')) || null
    } catch {
      return null
    }
  })

  function registrar(datos) {
    localStorage.setItem('fm_perfil', JSON.stringify(datos))
    setPerfil(datos)
  }

  if (!perfil) {
    return <Acceso onContinuar={registrar} />
  }

  return <AppPrincipal />
}
