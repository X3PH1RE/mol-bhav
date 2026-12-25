import { expect, test, type Page } from '@playwright/test'
import { openMarket } from './market'

const ROUND = [
  { kind: 'warmth', phraseId: 'ate' },
  { kind: 'counter', phraseId: 'less' },
  { kind: 'accept', phraseId: 'ok_give' },
] as const

const price = (page: Page, amount: number) => page.getByRole('img', { name: `${amount} rupees` })

async function speak(page: Page) {
  await page.getByRole('button', { name: 'Tap and say it' }).click()
  await expect(page.getByRole('button', { name: 'Listening' })).toBeVisible()
  await page.waitForTimeout(600)
  await page.getByRole('button', { name: 'Listening' }).click()
}

test.describe('with a microphone', () => {
  test('from the first screen to tomatoes for 55', async ({ page }) => {
    const { requests } = await openMarket(page, [...ROUND])
    await page.goto('/')
    await page.getByRole('button', { name: 'Next' }).click()
    await page.getByRole('button', { name: 'Enter the market' }).click()
    await page.getByRole('link', { name: 'Start haggling' }).click()

    await expect(price(page, 80)).toBeVisible()
    await speak(page)
    await expect(price(page, 70)).toBeVisible()
    await expect(page.getByText('Secret found')).toBeVisible()
    await speak(page)
    await expect(price(page, 55)).toBeVisible()
    await speak(page)
    await expect(page.getByText('You paid ₹55')).toBeVisible()
    expect(requests.map((r) => r.spoken)).toEqual([true, true, true])
  })

  test('reloading in the middle keeps the price', async ({ page }) => {
    await openMarket(page, [...ROUND])
    await page.goto('/stall/morning')
    await speak(page)
    await expect(price(page, 70)).toBeVisible()
    await page.reload()
    await expect(price(page, 70)).toBeVisible()
    await expect(page.getByText('ಸ್ವಲ್ಪ')).toBeVisible()
  })

  test('silence is explained and the player can go again', async ({ page }) => {
    const { failures } = await openMarket(page, [...ROUND])
    failures.push({ status: 422, error: 'silent' })
    await page.goto('/stall/morning')
    await speak(page)
    await expect(page.getByText("I couldn't hear you")).toBeVisible()
    await speak(page)
    await expect(price(page, 70)).toBeVisible()
  })

  test('a dropped connection is tried again as the same turn', async ({ page }) => {
    const { requests } = await openMarket(page, [...ROUND])
    let dropped = ''
    await page.route('**/api/turn', async (route) => {
      if (dropped) return route.fallback()
      dropped = route
        .request()
        .postDataBuffer()!
        .toString('latin1')
        .match(/name="turnKey"\r\n\r\n([^\r]*)/)![1]
      return route.abort()
    })
    await page.goto('/stall/morning')
    await speak(page)
    await expect(price(page, 70)).toBeVisible()
    expect(requests.map((r) => r.turnKey)).toEqual([dropped])
  })

  test('running out of spoken turns switches to tapping', async ({ page }) => {
    const { failures } = await openMarket(page)
    failures.push({ status: 429, error: 'limit' })
    await page.goto('/stall/morning')
    await speak(page)
    await expect(page.getByText('spoken turns for today')).toBeVisible()
    await page.getByRole('button', { name: 'Say it for me' }).click()
    await expect(price(page, 70)).toBeVisible()
  })
})

test('without a microphone the round can still be won', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError'))
  })
  const { requests } = await openMarket(page)
  await page.goto('/stall/morning')
  await page.getByRole('button', { name: 'Tap and say it' }).click()
  await expect(page.getByText("can't use the microphone")).toBeVisible()
  for (const amount of [70, 55]) {
    await page.getByRole('button', { name: 'Say it for me' }).click()
    await expect(price(page, amount)).toBeVisible()
  }
  await page.getByRole('button', { name: 'Say it for me' }).click()
  await expect(page.getByText('You paid ₹55')).toBeVisible()
  expect(requests.map((r) => r.phraseId)).toEqual(['ate', 'less', 'ok_give'])
})

test('if the stall cannot open, the player can try again', async ({ page }) => {
  await openMarket(page)
  let broken = true
  await page.route('**/api/game**', (route) => (broken ? route.fulfill({ status: 500, body: '' }) : route.fallback()))
  await page.goto('/stall/morning')
  await expect(page.getByText("The stall didn't open")).toBeVisible()
  broken = false
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(price(page, 80)).toBeVisible()
})

for (const path of [
  '/',
  '/market',
  '/stall/morning',
  '/battery',
  '/stall/noon',
  '/results',
  '/signup',
  '/share',
  '/c/abcdefgh',
]) {
  test(`${path} does not scroll sideways at 360px`, async ({ page }) => {
    await openMarket(page)
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  })
}
