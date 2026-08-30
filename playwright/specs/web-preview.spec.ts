import { expect, test } from '@playwright/test'

test('Rspeedy serves the Vue Lynx Web Preview and web bundle', async ({ page, request }) => {
  const bundle = await request.get('/main.web.bundle')
  expect(bundle.ok()).toBe(true)
  expect(await bundle.text()).toContain('app-service.js')

  const response = await page.goto('/__web_preview?casename=main.web.bundle')
  expect(response?.ok()).toBe(true)
  await expect(page.locator('lynx-view, #root').first()).toBeAttached({ timeout: 20_000 })
  await expect(page.getByText('How to Learn JavaScript Efficiently')).toBeVisible({ timeout: 20_000 })
})
