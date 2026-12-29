import { expect, test, type Page } from '@playwright/test'
import { openMarket } from './market'

const price = (page: Page, amount: number) => page.getByRole('img', { name: `${amount} rupees` })

async function speak(page: Page) {
  await page.getByRole('button', { name: 'Tap and say it' }).click()
  await page.waitForTimeout(600)
  await page.getByRole('button', { name: 'Listening' }).click()
}

const SOLO = [
  { kind: 'probe' },
  { kind: 'counter' },
  { kind: 'counter' },
  { kind: 'counter' },
  { kind: 'accept' },
] as const

test('the whole day: tomatoes with aunty, bananas alone, and the sticker', async ({ page }) => {
  test.slow()
  const { requests } = await openMarket(page, [...SOLO])
  await page.goto('/market')
  await expect(page.getByText('Opens at noon')).toBeAttached()
  await page.getByRole('link', { name: 'Start haggling' }).click()
  for (const amount of [70, 55, 50]) {
    await page.getByRole('button', { name: 'Say it for me' }).click()
    await expect(price(page, amount)).toBeVisible()
  }
  await page.getByRole('button', { name: 'Say it for me' }).click()
  await page.getByRole('link', { name: 'Next stall' }).click()

  await expect(page.getByText('Aunty has 1% left')).toBeVisible()
  await expect(page.getByText("Aunty's battery died")).toBeVisible()
  await page.getByRole('link', { name: 'Haggle alone' }).click()

  await expect(page.getByText("Aunty's phone is off")).toBeVisible()
  await expect(page.getByText('ಸ್ವಲ್ಪ').filter({ visible: true })).toHaveCount(0)
  for (const amount of [70, 55, 50, 45]) {
    await speak(page)
    await expect(price(page, amount)).toBeVisible()
  }
  await speak(page)
  await page.getByRole('link', { name: 'See how you did' }).click()

  await expect(page.getByRole('heading', { name: 'You saved ₹65' })).toBeVisible()
  await expect(page.getByText('Your better price came without aunty.')).toBeVisible()
  await expect(page.getByText('Bananas, on your own')).toBeVisible()
  await expect(page.getByRole('img', { name: '65 rupees saved in ಕನ್ನಡ' })).toBeVisible()
  expect(requests.slice(4).every((r) => r.spoken && !r.helped)).toBe(true)

  await page.getByRole('link', { name: 'Keep playing' }).click()
  await expect(page.getByText('You paid ₹45 of ₹80')).toBeVisible()
})

test('looking in the pocket counts as help for that turn only', async ({ page }) => {
  const { requests } = await openMarket(page, [{ kind: 'probe' }, { kind: 'counter' }])
  await page.goto('/stall/noon')
  await page.getByRole('button', { name: 'Look in your pocket' }).click()
  await expect(page.getByText('ಇದು ಫ್ರೆಶ್ ಇದ್ಯಾ?')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Tap and say it' })).toBeInViewport({ ratio: 1 })
  await speak(page)
  await expect(price(page, 70)).toBeVisible()
  await expect(page.getByText('ಇದು ಫ್ರೆಶ್ ಇದ್ಯಾ?')).toHaveCount(0)
  await speak(page)
  await expect(price(page, 55)).toBeVisible()
  expect(requests.map((r) => r.helped)).toEqual([true, false])
})

test('without a microphone the pocket stays open and wins the round', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError'))
  })
  await openMarket(page)
  await page.goto('/stall/noon')
  await page.getByRole('button', { name: 'Tap and say it' }).click()
  await page.getByRole('button', { name: 'ಇದು ಫ್ರೆಶ್ ಇದ್ಯಾ?' }).click()
  await expect(price(page, 70)).toBeVisible()
  await page.getByRole('button', { name: 'ಸರಿ, ಕೊಡಿ' }).click()
  await expect(page.getByText('You paid ₹70')).toBeVisible()
})

test('gossip about overpaying is heard, and is not counted as saving', async ({ page }) => {
  const { day } = await openMarket(page, [{ kind: 'accept' }])
  day.morning = { asked: 80, paid: 80, helped: true }
  await page.goto('/stall/noon')
  await expect(page.getByText('ಮಂಜು ಅಣ್ಣ ಎಲ್ಲಾ ಹೇಳಿದ್ರು!')).toBeVisible()
  await expect(price(page, 90)).toBeVisible()
  await speak(page)
  await page.getByRole('link', { name: 'See how you did' }).click()
  await expect(page.getByRole('heading', { name: 'You paid full price' })).toBeVisible()
  await expect(page.getByText('Manju anna told her you overpaid')).toBeVisible()
})

test('haggling again from the market starts a fresh round', async ({ page }) => {
  await openMarket(page, [{ kind: 'accept' }])
  await page.goto('/market')
  await page.getByRole('link', { name: 'Start haggling' }).click()
  await speak(page)
  await expect(page.getByText('You paid ₹80')).toBeVisible()
  await page.getByRole('link', { name: 'Leave the stall' }).click()
  await page.getByRole('link', { name: 'Haggle again' }).first().click()
  await expect(price(page, 80)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Tap and say it' })).toBeVisible()
})
