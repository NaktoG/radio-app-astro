import { describe, it, expect } from 'vitest'
import { COUNTRIES, COUNTRY_OPTIONS, COUNTRY_CODES, getCountryOptions } from '../countries'

describe('countries', () => {
  it('covers 249 ISO country/territory codes across continents and localizes the selector', () => {
    expect(COUNTRY_CODES).toHaveLength(249)
    expect(COUNTRY_CODES.every((code) => /^[A-Z]{2}$/.test(code))).toBe(true)
    for (const code of [
      'UY',
      'CL',
      'PY',
      'BO',
      'CA',
      'DE',
      'PT',
      'JP',
      'IN',
      'AU',
      'NZ',
      'ZA',
      'EG',
    ]) {
      expect(COUNTRY_CODES).toContain(code)
    }
    const spanish = getCountryOptions('es')
    const english = getCountryOptions('en')
    expect(spanish[0]).toEqual({ value: '', label: 'Todos los países' })
    expect(english[0]).toEqual({ value: '', label: 'All countries' })
    expect(spanish.find((c) => c.value === 'DE')?.label).toBe('Alemania')
    expect(english.find((c) => c.value === 'DE')?.label).toBe('Germany')
    expect(spanish.slice(1).map((c) => c.label)).toEqual(
      spanish
        .slice(1)
        .map((c) => c.label)
        .sort((a, b) => a.localeCompare(b, 'es'))
    )
  })
  it('exports a non-empty array', () => {
    expect(COUNTRIES.length).toBeGreaterThan(0)
  })

  it('includes an empty-code "Todos" option first', () => {
    expect(COUNTRIES[0].code).toBe('')
    expect(COUNTRIES[0].name).toBe('Todos')
  })

  it('each country has code and name', () => {
    for (const c of COUNTRIES) {
      expect(typeof c.code).toBe('string')
      expect(typeof c.name).toBe('string')
      expect(c.name.length).toBeGreaterThan(0)
    }
  })

  it('country codes are unique (except empty)', () => {
    const codes = COUNTRIES.map((c) => c.code).filter((c) => c !== '')
    expect(new Set(codes).size).toBe(codes.length)
  })

  it('COUNTRY_OPTIONS maps to value/label format', () => {
    expect(COUNTRY_OPTIONS[0]).toEqual({ value: '', label: 'Todos' })
    expect(COUNTRY_OPTIONS.length).toBe(COUNTRIES.length)
  })
})
