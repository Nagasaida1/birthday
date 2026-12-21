import { useEffect, useRef, useState } from 'react'
import { Music2 } from 'lucide-react'
import { Lullaby, SongPlayer } from '../lib/music'

type Player = { start(): Promise<void>; stop(): void; playing: boolean }

/** Visible on/off control for the background music. Never autoplays. */
export default function MusicToggle() {
  const player = useRef<Player | null>(null)
  const hasSong = useRef<Promise<boolean> | null>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    hasSong.current = SongPlayer.available()
    return () => player.current?.stop()
  }, [])

  const toggle = async () => {
    if (!player.current) {
      const song = await (hasSong.current ?? Promise.resolve(false))
      player.current = song ? new SongPlayer() : new Lullaby()
    }
    if (player.current.playing) {
      player.current.stop()
      setPlaying(false)
      return
    }
    try {
      await player.current.start()
      setPlaying(true)
    } catch {
      // a song file that cannot play falls back to the built-in piece
      if (player.current instanceof SongPlayer) {
        player.current = new Lullaby()
        await player.current.start().catch(() => undefined)
        setPlaying(player.current.playing)
      } else setPlaying(false)
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? 'Pause background music' : 'Play background music'}
      className={`glass fixed z-50 flex h-11 items-center gap-2 rounded-full px-3.5 text-sm font-medium text-rosegold-deep transition-transform duration-300 hover:-translate-y-0.5 sm:px-4 ${
        playing ? '' : 'music-nudge'
      }`}
      style={{
        top: 'max(1rem, env(safe-area-inset-top))',
        right: 'max(1rem, env(safe-area-inset-right))',
      }}
    >
      {playing ? (
        <span className="eq flex h-4 w-4 items-end justify-center gap-[2px]" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      ) : (
        <Music2 className="h-4 w-4" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{playing ? 'Music on' : 'Play music'}</span>
    </button>
  )
}
