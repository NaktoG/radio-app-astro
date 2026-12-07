import { useState } from 'preact/hooks'
import { RadioTower, X } from 'lucide-preact'

interface Props {
  english: boolean
  stationName: string
  onRetry: () => void
  onChoose: () => void
}

/** Mounted for a failed playback attempt, independent of the visible app section. */
export default function PlaybackNotice({ english, stationName, onRetry, onChoose }: Props) {
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null
  return (
    <aside class="playback-notice" role="alert" aria-atomic="true">
      <RadioTower size={22} aria-hidden="true" />
      <div class="playback-notice-copy">
        <strong>{stationName}</strong>
        <p>
          {english
            ? 'This station is currently unavailable.'
            : 'Esta emisora de momento no funciona.'}
        </p>
        <div class="playback-notice-actions">
          <button onClick={onRetry}>{english ? 'Try again' : 'Reintentar'}</button>
          <button
            onClick={() => {
              setDismissed(true)
              onChoose()
            }}
          >
            {english ? 'Choose another station' : 'Elegir otra emisora'}
          </button>
        </div>
      </div>
      <button
        class="playback-notice-close"
        aria-label={english ? 'Dismiss notice' : 'Cerrar aviso'}
        onClick={() => setDismissed(true)}
      >
        <X size={20} aria-hidden="true" />
      </button>
    </aside>
  )
}
