import { useProgress } from '@react-three/drei'
import { useEffect, useState } from 'react'
import { useData, useView } from './data/store'
import { Scene } from './scene/Scene'
import { DialogHost } from './ui/Dialog'
import { Login } from './ui/Login'
import { Panel } from './ui/Panel'
import { TopBar } from './ui/TopBar'

function Memuat() {
  const { active, progress } = useProgress()
  const [siap, setSiap] = useState(false)
  useEffect(() => {
    if (active || progress < 100) return
    const t = setTimeout(() => setSiap(true), 700)
    return () => clearTimeout(t)
  }, [active, progress])
  return (
    <div className="memuat" data-siap={siap || undefined} role="status" aria-hidden={siap}>
      <span>Membangun kawasan</span>
      <div className="meter"><i style={{ width: `${progress}%` }} /></div>
    </div>
  )
}

export default function App() {
  const user = useData((s) => s.user)
  const night = useView((s) => s.night)
  return (
    <div className="app" data-night={night || undefined} data-login={!user || undefined}>
      <div className="kanvas"><Scene idle={!user} /></div>
      {user ? <><TopBar /><Panel /></> : <Login />}
      <DialogHost />
      <Memuat />
    </div>
  )
}
