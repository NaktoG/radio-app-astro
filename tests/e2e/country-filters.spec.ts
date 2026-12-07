import { expect, test } from '@playwright/test'

test('country and quantity filters show full results without horizontal overflow', async ({
  page,
}) => {
  // This diagnostic header is accepted only on loopback in development/test.
  await page.setExtraHTTPHeaders({ 'x-radio-app-local-diagnostic-auth': 'measure-player-route' })
  await page.route('**/api/favorites*', (route) => route.fulfill({ json: [] }))
  await page.route('**/api/stations?*', (route) => {
    const params = new URL(route.request().url()).searchParams
    const country = params.get('countrycode') || 'ALL'
    const count = country === 'AQ' ? 0 : Number(params.get('limit'))
    return route.fulfill({
      json: Array.from({ length: count }, (_, i) => ({
        stationuuid: `${country}-${i}`,
        name: `${country} Radio ${i + 1}`,
        country,
        countrycode: country,
        url: 'https://example.com/radio',
        tags: 'jazz',
      })),
    })
  })
  await page.goto('/player')
  const country = page.getByRole('combobox', { name: 'País', exact: true })
  const quantity = page.getByRole('combobox', { name: 'Cantidad de emisoras' })
  await expect(country.locator('option')).toHaveCount(250)
  await expect(page.locator('.radio-row')).toHaveCount(50)
  await country.selectOption('UY')
  await quantity.selectOption('100')
  await expect(page.locator('.radio-row')).toHaveCount(100)
  await expect(page.locator('.radio-row').first()).toContainText('UY Radio 1')
  await quantity.selectOption('150')
  await expect(page.locator('.radio-row')).toHaveCount(150)
  await expect(page.getByText('150 emisoras encontradas · hasta 150')).toBeVisible()
  // The longest country names must not widen the page on mobile.
  await country.selectOption('GS')
  await expect(page.locator('.radio-row').first()).toContainText('GS Radio 1')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  )
  const search = page.getByRole('button', { name: 'Buscar emisoras', exact: true })
  await search.click()
  await expect(quantity).toHaveValue('150')
  await country.selectOption('JP')
  await page.getByRole('combobox', { name: 'Género', exact: true }).selectOption('jazz')
  await page.getByRole('searchbox').fill('FM')
  await expect(page.locator('.radio-row').first()).toContainText('JP Radio 1')
  await country.selectOption('')
  await expect(page.locator('.radio-row').first()).toContainText('ALL Radio 1')
  await expect(page.locator('.radio-row')).toHaveCount(150)
  await quantity.selectOption('50')
  await expect(page.locator('.radio-row')).toHaveCount(50)
  await country.selectOption('AQ')
  await expect(page.getByText('0 emisoras encontradas · hasta 50')).toBeVisible()
  await expect(page.locator('.radio-row')).toHaveCount(0)
  await country.selectOption('CL')
  await expect(page.locator('.radio-row')).toHaveCount(50)
  await page.getByRole('heading', { name: 'Encontrá tu próxima favorita' }).scrollIntoViewIfNeeded()
  await page.screenshot({ path: `/tmp/radio-filters-${test.info().project.name}.png` })
})
