import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => vi.unstubAllGlobals())

describe('directory request filters', () => {
  it('sends country and limit to the API, separates caches, and omits country for All', async () => {
    vi.resetModules()
    const fetcher = vi.fn().mockImplementation(async () => Response.json([]))
    vi.stubGlobal('fetch', fetcher)
    const { fetchStations, searchStations } = await import('../api')
    await fetchStations({ countrycode: 'UY', limit: 100 })
    let url = new URL(fetcher.mock.calls.at(-1)![0], 'https://radio.example')
    expect(url.searchParams.get('countrycode')).toBe('UY')
    expect(url.searchParams.get('limit')).toBe('100')
    await fetchStations({ countrycode: 'UY', limit: 150 })
    expect(fetcher).toHaveBeenCalledTimes(2)
    await fetchStations({ countrycode: 'UY', limit: 150 })
    expect(fetcher).toHaveBeenCalledTimes(2)
    await searchStations('FM', '', 'jazz', 150)
    url = new URL(fetcher.mock.calls.at(-1)![0], 'https://radio.example')
    expect(url.searchParams.has('countrycode')).toBe(false)
    expect(url.searchParams.get('limit')).toBe('150')
    expect(url.searchParams.get('name')).toBe('FM')
    expect(url.searchParams.get('tag')).toBe('jazz')
    await fetchStations({ countrycode: '', limit: 50 })
    url = new URL(fetcher.mock.calls.at(-1)![0], 'https://radio.example')
    expect(url.searchParams.has('countrycode')).toBe(false)
  })
})
