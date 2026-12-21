
import { useState } from 'react'
import Acceso from './Acceso'
import AppPrincipal from './AppPrincipal'

export default function App() {
  const [acceso, setAcceso] = useState(false)

  if (!acceso) {
    return <Acceso onContinuar={() => setAcceso(true)} />
  }

  return <AppPrincipal />
}
