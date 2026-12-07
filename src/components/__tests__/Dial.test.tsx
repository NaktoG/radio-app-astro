import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/preact'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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
  vi.mocked(fetchStations).mockResolvedValue([station])
  vi.mocked(searchStations).mockResolvedValue([station])
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('radio navigation', () => {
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
