import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/preact'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'preact/test-utils'
import Dial from '../Dial'
import { fetchStations, searchStations } from '../../lib/api'
import type { Radio } from '../../lib/types'

const station = {
  stationuuid: 'radio-1',
  name: 'Radio de prueba',
  country: 'Argentina',
  tags: 'rock',
  favicon: '',
  url: 'https://example.com/live',
  url_resolved: 'https://example.com/live',
} as Radio
vi.mock('../../lib/api', () => ({
  fetchStations: vi.fn(),
  searchStations: vi.fn(),
  fetchStationsByUuids: vi.fn(async () => []),
}))

beforeEach(() => {
  vi.clearAllMocks()
  history.replaceState(null, '', '/player')
  Element.prototype.scrollIntoView = vi.fn()
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
  vi.mocked(fetchStations).mockResolvedValue([station])
  vi.mocked(searchStations).mockResolvedValue([station])
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('unavailable station notice', () => {
  it.each([
    {
      english: false,
      listen: 'Escuchar Radio de prueba',
      message: 'Esta emisora de momento no funciona.',
      retry: 'Reintentar',
    },
    {
      english: true,
      listen: 'Listen to Radio de prueba',
      message: 'This station is currently unavailable.',
      retry: 'Try again',
    },
  ])(
    'announces failed playback and clears the notice on retry (English: $english)',
    async ({ english, listen, message, retry }) => {
      vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(
        new DOMException('Unavailable stream', 'NotSupportedError')
      )
      const { container } = render(<Dial english={english} profile={false} />)
      fireEvent.click(await screen.findByRole('button', { name: listen }))
      const notice = await screen.findByRole('alert')
      expect(notice.textContent).toContain(message)
      expect(notice.textContent).toContain(station.name)
      expect(screen.getAllByRole('alert')).toHaveLength(1)
      fireEvent.click(within(notice).getByRole('button', { name: retry }))
      expect(screen.queryByRole('alert')).toBeNull()
      expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2)
      fireEvent.playing(container.querySelector('audio')!)
      expect(screen.queryByRole('alert')).toBeNull()
    }
  )

  it('shows stream errors while browsing and can be dismissed without losing the selection', async () => {
    const { container } = render(<Dial english={false} profile={false} />)
    const audio = container.querySelector('audio')!
    fireEvent.click(await screen.findByRole('button', { name: 'Escuchar Radio de prueba' }))
    fireEvent.playing(audio)
    const nav = within(screen.getByRole('navigation', { name: 'Navegación móvil' }))
    fireEvent.click(nav.getByRole('button', { name: 'Buscar' }))
    fireEvent.error(audio)
    fireEvent.pause(audio)
    const notice = screen.getByRole('alert')
    expect(notice.textContent).toContain('Esta emisora de momento no funciona.')
    expect(location.search).toBe('?view=search')
    fireEvent.click(within(notice).getByRole('button', { name: 'Cerrar aviso' }))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(audio.src).toBe(station.url)
    fireEvent.click(nav.getByRole('button', { name: 'Escuchar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Reproducir radio' }))
    fireEvent.error(audio)
    expect(screen.getByRole('alert').textContent).toContain(station.name)
    fireEvent.click(
      within(screen.getByRole('alert')).getByRole('button', { name: 'Elegir otra emisora' })
    )
    expect(container.querySelector('.browse-content')?.hasAttribute('hidden')).toBe(false)
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('shows the notice after a 15-second connection timeout', async () => {
    vi.mocked(HTMLMediaElement.prototype.play).mockImplementation(() => new Promise(() => {}))
    render(<Dial english={false} profile={false} />)
    const listen = await screen.findByRole('button', { name: 'Escuchar Radio de prueba' })
    vi.useFakeTimers()
    await act(async () => {
      fireEvent.click(listen)
    })
    expect(screen.queryByRole('alert')).toBeNull()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(15_001)
    })
    expect(screen.getByRole('alert').textContent).toContain('Esta emisora de momento no funciona.')
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledOnce()
  })

  it('does not show an old failure after switching to another station', async () => {
    const other = {
      ...station,
      stationuuid: 'radio-2',
      name: 'Otra radio',
      url: 'https://example.com/other',
      url_resolved: 'https://example.com/other',
    }
    vi.mocked(fetchStations).mockResolvedValue([station, other])
    let rejectOld!: (reason: Error) => void
    vi.mocked(HTMLMediaElement.prototype.play).mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          rejectOld = reject
        })
    )
    const { container } = render(<Dial english={false} profile={false} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Escuchar Radio de prueba' }))
    const nav = within(screen.getByRole('navigation', { name: 'Navegación móvil' }))
    fireEvent.click(nav.getByRole('button', { name: 'Explorar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Escuchar Otra radio' }))
    await act(async () => {
      rejectOld(new Error('Old stream failed'))
    })
    fireEvent.playing(container.querySelector('audio')!)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(container.querySelector('audio')!.src).toBe(other.url)
  })
})

describe('radio navigation', () => {
  it('stops and unloads each old stream before starting the next one during rapid changes', async () => {
    const stations = [
      station,
      {
        ...station,
        stationuuid: 'radio-2',
        name: 'Radio Dos',
        url: 'https://example.com/two',
        url_resolved: 'https://example.com/two',
      },
      {
        ...station,
        stationuuid: 'radio-3',
        name: 'Radio Tres',
        url: 'https://example.com/three',
        url_resolved: 'https://example.com/three',
      },
    ]
    vi.mocked(fetchStations).mockResolvedValue(stations)
    const operations: string[] = []
    vi.mocked(HTMLMediaElement.prototype.play).mockImplementation(function (
      this: HTMLMediaElement
    ) {
      operations.push(`play:${this.getAttribute('src')}`)
      Object.defineProperty(this, 'paused', { configurable: true, value: false })
      return Promise.resolve()
    })
    vi.mocked(HTMLMediaElement.prototype.pause).mockImplementation(function (
      this: HTMLMediaElement
    ) {
      operations.push(`pause:${this.getAttribute('src')}`)
      Object.defineProperty(this, 'paused', { configurable: true, value: true })
    })
    vi.mocked(HTMLMediaElement.prototype.load).mockImplementation(function (
      this: HTMLMediaElement
    ) {
      operations.push(`load:${this.getAttribute('src')}`)
    })
    const { container } = render(<Dial english={false} profile={false} />)
    const audio = container.querySelector('audio')!
    fireEvent.click(await screen.findByRole('button', { name: 'Escuchar Radio de prueba' }))
    fireEvent.playing(audio)
    const nav = within(screen.getByRole('navigation', { name: 'Navegación móvil' }))
    for (const next of stations.slice(1)) {
      fireEvent.click(nav.getByRole('button', { name: 'Explorar' }))
      fireEvent.click(screen.getByRole('button', { name: `Escuchar ${next.name}` }))
    }
    expect(container.querySelectorAll('audio')).toHaveLength(1)
    expect(container.querySelector('audio')).toBe(audio)
    expect(operations).toEqual([
      'play:https://example.com/live',
      'pause:https://example.com/live',
      'load:null',
      'play:https://example.com/two',
      'pause:https://example.com/two',
      'load:null',
      'play:https://example.com/three',
    ])
    fireEvent.playing(audio)
    fireEvent.pause(audio) // An old queued pause must not change the new playing state.
    expect(screen.getByRole('button', { name: 'Pausar radio' })).toBeTruthy()
  })

  it('stops and releases the audio element when the player is unmounted', async () => {
    const { container, unmount } = render(<Dial english={false} profile={false} />)
    const audio = container.querySelector('audio')!
    fireEvent.click(await screen.findByRole('button', { name: 'Escuchar Radio de prueba' }))
    unmount()
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledOnce()
    expect(HTMLMediaElement.prototype.load).toHaveBeenCalledOnce()
    expect(audio.getAttribute('src')).toBeNull()
  })

  it('blocks late playback after a connection timeout', async () => {
    vi.mocked(HTMLMediaElement.prototype.play).mockImplementation(() => new Promise(() => {}))
    const { container } = render(<Dial english={false} profile={false} />)
    const listen = await screen.findByRole('button', { name: 'Escuchar Radio de prueba' })
    vi.useFakeTimers()
    await act(async () => {
      fireEvent.click(listen)
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(15_001)
    })
    fireEvent.playing(container.querySelector('audio')!)
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(2)
    expect(screen.getByRole('alert')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Pausar radio' })).toBeNull()
  })

  it('keeps the same audio and station when moving between player and discovery', async () => {
    const { container } = render(<Dial english={false} profile={false} />)
    const audio = container.querySelector('audio')!
    fireEvent.click(await screen.findByRole('button', { name: 'Escuchar Radio de prueba' }))
    Object.defineProperty(audio, 'paused', { configurable: true, value: false })
    fireEvent.playing(audio)
    expect(location.search).toBe('?view=listening')
    expect(container.querySelector('.browse-content')?.hasAttribute('hidden')).toBe(true)
    expect(screen.getAllByRole('region', { name: 'Reproductor' })).toHaveLength(1)
    const nav = within(screen.getByRole('navigation', { name: 'Navegación móvil' }))
    fireEvent.click(nav.getByRole('button', { name: 'Explorar' }))
    expect(container.querySelector('audio')).toBe(audio)
    expect(audio.src).toBe(station.url)
    expect(HTMLMediaElement.prototype.pause).not.toHaveBeenCalled()
    fireEvent.click(nav.getByRole('button', { name: 'Escuchar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Pausar radio' }))
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledOnce()
  })
  it('opens genre search and sends the chosen filter to the directory', async () => {
    render(<Dial english={false} profile={false} />)
    fireEvent.click(screen.getByRole('button', { name: 'Jazz' }))
    await waitFor(() => expect(searchStations).toHaveBeenCalledWith('', 'AR', 'jazz', 50))
    fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'Mitre' } })
    await waitFor(() => expect(searchStations).toHaveBeenCalledWith('Mitre', 'AR', 'jazz', 50))
    expect(location.search).toBe('?view=search')
  })
})

describe('country and station limit filters', () => {
  it('shows the selected quantity in Explore instead of truncating the list to five', async () => {
    vi.mocked(fetchStations).mockImplementation(async (filters) =>
      Array.from({ length: filters?.limit || 50 }, (_, i) => ({
        ...station,
        stationuuid: `radio-${i}`,
        name: `Emisora ${i + 1}`,
      }))
    )
    const { container } = render(<Dial english={false} profile={false} />)
    await waitFor(() => expect(container.querySelectorAll('.radio-row')).toHaveLength(50))
    for (const limit of [100, 150, 50]) {
      fireEvent.change(screen.getByRole('combobox', { name: 'Cantidad de emisoras' }), {
        target: { value: String(limit) },
      })
      await waitFor(() =>
        expect(fetchStations).toHaveBeenLastCalledWith({ countrycode: 'AR', tag: '', limit })
      )
      await waitFor(() => expect(container.querySelectorAll('.radio-row')).toHaveLength(limit))
      expect(screen.getByText(`${limit} emisoras encontradas · hasta ${limit}`)).toBeTruthy()
    }
  })

  it('offers the full country list and preserves country, genre and quantity in search', async () => {
    const { container } = render(<Dial english={false} profile={false} />)
    const country = screen.getByRole('combobox', { name: 'País' })
    expect(within(country).getAllByRole('option')).toHaveLength(250)
    expect(within(country).getByRole('option', { name: 'Uruguay' })).toBeTruthy()
    expect(within(country).getByRole('option', { name: 'Japón' })).toBeTruthy()
    fireEvent.change(country, { target: { value: 'UY' } })
    fireEvent.change(screen.getByRole('combobox', { name: 'Cantidad de emisoras' }), {
      target: { value: '150' },
    })
    fireEvent.change(screen.getByRole('combobox', { name: 'Género' }), {
      target: { value: 'rock' },
    })
    await waitFor(() =>
      expect(fetchStations).toHaveBeenLastCalledWith({ countrycode: 'UY', tag: 'rock', limit: 150 })
    )
    const nav = within(screen.getByRole('navigation', { name: 'Navegación móvil' }))
    fireEvent.click(nav.getByRole('button', { name: 'Buscar' }))
    fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'Oceano' } })
    await waitFor(() =>
      expect(searchStations).toHaveBeenLastCalledWith('Oceano', 'UY', 'rock', 150)
    )
    fireEvent.change(screen.getByRole('combobox', { name: 'Cantidad de emisoras' }), {
      target: { value: '100' },
    })
    await waitFor(() =>
      expect(searchStations).toHaveBeenLastCalledWith('Oceano', 'UY', 'rock', 100)
    )
    fireEvent.change(country, { target: { value: '' } })
    await waitFor(() => expect(searchStations).toHaveBeenLastCalledWith('Oceano', '', 'rock', 100))
    await waitFor(() => expect(container.querySelectorAll('.radio-row')).toHaveLength(1))
    expect(screen.getByText('1 emisoras encontradas · hasta 100')).toBeTruthy()
    fireEvent.click(nav.getByRole('button', { name: 'Favoritas' }))
    expect(screen.queryByRole('combobox', { name: 'Cantidad de emisoras' })).toBeNull()
    fireEvent.click(nav.getByRole('button', { name: 'Explorar' }))
    expect(
      (screen.getByRole('combobox', { name: 'Cantidad de emisoras' }) as HTMLSelectElement).value
    ).toBe('100')
    expect((screen.getByRole('combobox', { name: 'País' }) as HTMLSelectElement).value).toBe('')
  })

  it('keeps current playback while country and quantity change', async () => {
    const { container } = render(<Dial english={false} profile={false} />)
    const audio = container.querySelector('audio')!
    fireEvent.click(await screen.findByRole('button', { name: 'Escuchar Radio de prueba' }))
    Object.defineProperty(audio, 'paused', { configurable: true, value: false })
    fireEvent.playing(audio)
    const nav = within(screen.getByRole('navigation', { name: 'Navegación móvil' }))
    fireEvent.click(nav.getByRole('button', { name: 'Explorar' }))
    fireEvent.change(screen.getByRole('combobox', { name: 'País' }), { target: { value: 'JP' } })
    fireEvent.change(screen.getByRole('combobox', { name: 'Cantidad de emisoras' }), {
      target: { value: '150' },
    })
    await waitFor(() =>
      expect(fetchStations).toHaveBeenLastCalledWith({ countrycode: 'JP', tag: '', limit: 150 })
    )
    expect(container.querySelectorAll('audio')).toHaveLength(1)
    expect(container.querySelector('audio')).toBe(audio)
    expect(audio.src).toBe(station.url)
    expect(HTMLMediaElement.prototype.pause).not.toHaveBeenCalled()
  })

  it('uses English country names and handles a country without stations', async () => {
    vi.mocked(fetchStations).mockResolvedValue([])
    render(<Dial english={true} profile={false} />)
    const country = screen.getByRole('combobox', { name: 'Country' })
    expect(within(country).getByRole('option', { name: 'Japan' })).toBeTruthy()
    expect(within(country).getByRole('option', { name: 'All countries' })).toBeTruthy()
    fireEvent.change(country, { target: { value: 'AQ' } })
    await waitFor(() =>
      expect(fetchStations).toHaveBeenLastCalledWith({ countrycode: 'AQ', tag: '', limit: 50 })
    )
    expect(await screen.findByText('0 stations found · up to 50')).toBeTruthy()
    expect(
      screen.getByText(
        'No stations are available with these filters. Try another name, country or genre.'
      )
    ).toBeTruthy()
  })
})
