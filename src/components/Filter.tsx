import { useEffect, useState } from 'preact/hooks'
import { Select } from '../ui'
import { useI18n } from '../i18n/client'
import type { StationFilter } from '../lib/types'
import { COUNTRY_OPTIONS } from '../lib/countries'

interface Props {
  onChange: (filters: StationFilter) => void
}

const LIMIT_OPTIONS = [
  { value: '50', label: '50' },
  { value: '100', label: '100' },
  { value: '150', label: '150' },
]

export default function Filter({ onChange }: Props) {
  const { t } = useI18n()
  const [country, setCountry] = useState('AR')
  const [limit, setLimit] = useState(150)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!ready) {
      setReady(true)
      onChange({ countrycode: country, limit, order: 'votes', reverse: true })
    }
  }, [])

  function emit(c: string, l: number) {
    onChange({ countrycode: c, limit: l, order: 'votes', reverse: true })
  }

  return (
    <div class="grid w-full max-w-full min-w-0 grid-cols-1 min-[390px]:grid-cols-[minmax(0,1fr)_7rem] sm:flex sm:flex-wrap gap-2 items-end">
      <Select
        label={t('PLAYER.COUNTRY')}
        options={COUNTRY_OPTIONS}
        value={country}
        onChange={(v) => {
          setCountry(v)
          emit(v, limit)
        }}
        class="sm:w-48"
      />
      <Select
        label={t('PLAYER.LIMIT')}
        options={LIMIT_OPTIONS}
        value={String(limit)}
        onChange={(v) => {
          const n = Number(v)
          setLimit(n)
          emit(country, n)
        }}
        class="sm:w-32"
      />
    </div>
  )
}
