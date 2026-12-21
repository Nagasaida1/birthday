import { lazy, Suspense, useEffect, useState } from 'react'
import { spawnHearts } from './lib/hearts'
import Background from './components/Background'
import ParticleCanvas from './components/ParticleCanvas'
import MusicToggle from './components/MusicToggle'
import Landing from './components/Landing'

// The rest of the experience is split out and prefetched while the landing screen is shown.
const loadExperience = () => import('./components/Experience')
const Experience = lazy(loadExperience)

export default function App() {
  const [opened, setOpened] = useState(false)

  useEffect(() => {
    void loadExperience()
  }, [])

  // The page itself never scrolls: each chapter scrolls inside its own screen if needed.
  useEffect(() => {
    document.documentElement.classList.add('lock-scroll')
  }, [])

  // Tap or click anywhere (outside controls) to release a few little hearts.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button, a')) return
      spawnHearts(e.clientX, e.clientY, 3)
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [])

  return (
    <>
      <Background />
      <ParticleCanvas />
      <MusicToggle />

      {!opened && <Landing onOpen={() => setOpened(true)} />}

      {opened && (
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      )}
    </>
  )
}
