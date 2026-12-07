import { useEffect, useRef, useState } from 'preact/hooks'
import type { Radio } from '../lib/types'

export type PlaybackStatus = 'idle' | 'waiting' | 'playing' | 'paused' | 'error'

function releaseAudio(element: HTMLAudioElement) {
  element.pause()
  element.removeAttribute('src')
  // Abort the previous network request and discard its buffered audio.
  element.load()
}
/** The sole owner of the audio element and playback lifecycle. */
export function useRadioPlayback() {
  const audio = useRef<HTMLAudioElement>(null)
  const selected = useRef<Radio | null>(null)
  const attempt = useRef(0)
  const wantsPlayback = useRef(false)
  const [station, select] = useState<Radio | null>(null)
  const [status, setStatus] = useState<PlaybackStatus>('idle')
  const [volume, updateVolume] = useState(0.7)
  const [recent, setRecent] = useState<Radio[]>([])
  useEffect(() => {
    // Capture the element: Preact may clear audio.current before cleanup runs.
    const element = audio.current
    return () => {
      attempt.current += 1
      wantsPlayback.current = false
      if (element) releaseAudio(element)
    }
  }, [])
  // A silent or stalled endpoint must not leave the controls connecting forever.
  useEffect(() => {
    if (status !== 'waiting') return
    const token = attempt.current
    const timer = setTimeout(() => {
      if (token !== attempt.current) return
      attempt.current += 1
      wantsPlayback.current = false
      audio.current?.pause()
      setStatus('error')
    }, 15_000)
    return () => clearTimeout(timer)
  }, [status, station])
  function setVolume(value: number) {
    const normalized = Math.max(0, Math.min(1, value))
    updateVolume(normalized)
    if (audio.current) audio.current.volume = normalized
  }
  function play(next: Radio, restart = false) {
    const element = audio.current
    if (!element) return
    const token = ++attempt.current
    if (!restart && selected.current?.stationuuid === next.stationuuid && !element.paused) {
      wantsPlayback.current = false
      element.pause()
      setStatus('paused')
      return
    }
    const replaceSource =
      selected.current?.stationuuid !== next.stationuuid || restart || element.error
    if (replaceSource) {
      wantsPlayback.current = false
      if (selected.current) releaseAudio(element)
      element.src = next.url_resolved || next.url
    }
    selected.current = next
    select(next)
    element.volume = volume
    wantsPlayback.current = true
    setStatus('waiting')
    void element.play().catch((error: unknown) => {
      if (token !== attempt.current) return
      if (!(error instanceof Error) || error.name !== 'AbortError') {
        wantsPlayback.current = false
        element.pause()
        setStatus('error')
      }
    })
  }
  const audioEvents = {
    onPlaying() {
      // A late event after a timeout or manual pause must not restart audio.
      if (!wantsPlayback.current) {
        audio.current?.pause()
        return
      }
      setStatus('playing')
      const current = selected.current
      if (current)
        setRecent((previous) =>
          [current, ...previous.filter((r) => r.stationuuid !== current.stationuuid)].slice(0, 6)
        )
    },
    onWaiting() {
      if (wantsPlayback.current) setStatus('waiting')
    },
    onPause() {
      // pause() from the old source may arrive after the next play() started.
      if (audio.current && !audio.current.paused) return
      setStatus((current) => (current === 'error' ? 'error' : 'paused'))
    },
    onError() {
      if (!wantsPlayback.current) return
      attempt.current += 1
      wantsPlayback.current = false
      audio.current?.pause()
      setStatus('error')
    },
    onEnded() {
      wantsPlayback.current = false
      setStatus('paused')
    },
  }
  return { audio, audioEvents, station, status, recent, volume, setVolume, play }
}
