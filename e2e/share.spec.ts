import { expect, test, type Page } from '@playwright/test'
import { openMarket } from './market'

const LINK = 'http://localhost:3200/c/abcdefgh'
const price = (page: Page, amount: number) => page.getByRole('img', { name: `${amount} rupees` })

async function openShare(page: Page) {
  const market = await openMarket(page)
  market.day.noon = { asked: 80, paid: 45, helped: false }
  market.day.stickers = ['solo']
  await page.goto('/results')
  await page.getByRole('link', { name: 'Show off my sticker' }).filter({ visible: true }).click()
  await expect(page.getByRole('heading', { name: 'Show it off' })).toBeVisible()
}

test('a sticker can be saved as a picture or copied as a link', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openShare(page)
  const card = page.getByRole('img', { name: 'I haggled in Kannada and paid ₹45, not ₹80' })
  // Drawing it is heavy work for the server, which is slow when every test runs at once.
  await expect(card).toBeVisible({ timeout: 15_000 })
  expect(await card.evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([
    1080, 1350,
  ])

  await page.getByRole('button', { name: 'Copy link' }).click()
  await expect(page.getByRole('button', { name: 'Link copied' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(LINK)

  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Save image' }).click()
  expect((await download).suggestedFilename()).toBe('mol-bhav.png')
})

test("the phone's own share menu gets the picture and the link", async ({ page }) => {
  await page.addInitScript(() => {
    const shared: { text?: string; files?: string[] }[] = []
    Object.assign(window, { shared })
    navigator.canShare = () => true
    navigator.share = async (data) => {
      shared.push({ text: data?.text, files: data?.files?.map((file) => `${file.name} ${file.type}`) })
    }
  })
  await openShare(page)
  await page.getByRole('button', { name: 'Share with friends' }).click()
  const shared = await page.evaluate(
    () => (window as unknown as { shared: { text: string; files: string[] }[] }).shared,
  )
  expect(shared).toEqual([{ text: expect.stringContaining(LINK), files: ['mol-bhav.png image/png'] }])
})

test('with nothing saved yet, sharing points back to the market', async ({ page }) => {
  await openMarket(page)
  await page.goto('/share')
  await expect(page.getByRole('heading', { name: 'Nothing to show off yet' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'To the market' })).toBeVisible()
})

test('a friend takes the challenge from the same price and sees who won', async ({ page }) => {
  await openMarket(page)
  await page.goto('/c/abcdefgh')
  await expect(page.getByRole('heading', { name: 'Can you beat ₹45?' })).toBeVisible()
  expect(await page.content()).not.toMatch(/last until tomorrow|floor|secretVia/)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/c\/abcdefgh\/opengraph-image/)

  await page.getByRole('link', { name: 'Take the challenge' }).click()
  await expect(price(page, 90)).toBeVisible()
  await page.getByRole('button', { name: 'Look in your pocket' }).click()
  await page.getByRole('button', { name: 'ಸರಿ, ಕೊಡಿ' }).click()
  await expect(page.getByText('You paid ₹90')).toBeVisible()
  await expect(page.getByText('Your friend paid ₹45, so they win this one.')).toBeVisible()

  await page.reload()
  await expect(page.getByText('Your friend paid ₹45, so they win this one.')).toBeVisible()
  await page.getByRole('button', { name: 'Again' }).click()
  await expect(price(page, 90)).toBeVisible()
})

test('an unknown link still opens the game', async ({ page }) => {
  await openMarket(page)
  await page.goto('/c/zzzzzzzz')
  await expect(page.getByRole('heading', { name: 'This challenge has packed up' })).toBeVisible()
  await page.getByRole('link', { name: 'Start haggling' }).click()
  await expect(page).toHaveURL('/')
})

test('a saving at closing time alone has no sticker to show off', async ({ page }) => {
  const { day } = await openMarket(page)
  day.morning = day.noon = { asked: 80, paid: 80, helped: true }
  day.evening = { asked: 60, paid: 55, helped: false }
  await page.goto('/results')
  await expect(page.getByRole('heading', { name: 'You saved ₹5' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Show off my sticker' })).toHaveCount(0)
})

test('with nothing to show off, the page still lines up on a laptop', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 650 })
  await openMarket(page)
  await page.goto('/share')
  const left = async (role: 'heading' | 'link', name: string) => (await page.getByRole(role, { name }).boundingBox())!.x
  await expect(page.getByRole('heading', { name: 'Nothing to show off yet' })).toBeVisible()
  expect(await left('heading', 'Nothing to show off yet')).toBe(await left('link', 'To the market'))
})
