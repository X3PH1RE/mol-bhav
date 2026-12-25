import { expect, test, type Page } from '@playwright/test'
import { learnPack } from '../src/content'
import { LANGS } from '../src/voice/lang'
import { openMarket } from './market'

const bid = (page: Page, amount: number) =>
  page.getByRole('img', { name: `Another customer, offering ${amount} rupees` })

async function speak(page: Page) {
  await page.getByRole('button', { name: 'Tap and say it' }).click()
  await page.waitForTimeout(600)
  await page.getByRole('button', { name: 'Listening' }).click()
}

test('the last kilo opens after the bananas, and a regular wins it from the market to the bag', async ({ page }) => {
  const { day } = await openMarket(page, [{ kind: 'warmth' }, { kind: 'warmth' }, { kind: 'accept' }])
  day.morning = { asked: 80, paid: 55, helped: true }
  await page.goto('/market')
  await expect(page.getByRole('link', { name: 'Haggle alone' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Go for it' })).toHaveCount(0)

  day.noon = { asked: 80, paid: 45, helped: false }
  await page.reload()
  await page.getByRole('link', { name: 'Go for it' }).click()
  await expect(bid(page, 45)).toBeVisible()
  await expect(page.getByText('4 turns left')).toBeVisible()
  await speak(page)
  await expect(bid(page, 50)).toBeVisible()
  await expect(page.getByText('he looks after his regulars')).toHaveCount(0)
  await speak(page)
  await expect(bid(page, 55)).toBeVisible()
  await expect(page.getByText('he looks after his regulars')).toBeVisible()
  await speak(page)
  await expect(page.getByText('You paid ₹55')).toBeVisible()
  await expect(page.getByText('he would rather sell to you')).toBeVisible()

  await page.getByRole('link', { name: 'See how you did' }).click()
  await expect(page.getByRole('heading', { name: 'You saved ₹65' })).toBeVisible()
  await expect(page.getByText('The last kilo, ahead of a rival')).toBeVisible()
})

test('the rival answers every offer, and takes the kilo after four turns', async ({ page }) => {
  await openMarket(page, [{ kind: 'offer', amount: 50 }, { kind: 'counter' }, { kind: 'offtopic' }, { kind: 'probe' }])
  await page.goto('/stall/evening')
  await speak(page)
  await expect(bid(page, 55)).toBeVisible()
  await expect(page.getByText('ನಾನು ಐವತ್ತೈದು ಕೊಡ್ತೀನಿ!')).toBeVisible()
  for (let i = 0; i < 3; i++) await speak(page)
  await expect(page.getByRole('heading', { name: 'She got there first' })).toBeVisible()
  await page.getByRole('button', { name: 'Again' }).click()
  await expect(bid(page, 45)).toBeVisible()
})

test('the pocket has what a regular would say', async ({ page }) => {
  const { requests } = await openMarket(page)
  await page.goto('/stall/evening')
  const turns = [
    { bid: 45, phrase: /ನಾನು ದಿನಾ/ },
    { bid: 50, phrase: /ಊಟ ಆಯ್ತಾ/ },
    { bid: 55, phrase: /ಸರಿ, ಕೊಡಿ/ },
  ]
  for (const turn of turns) {
    // The pocket closes when the answer to the last turn arrives.
    await expect(bid(page, turn.bid)).toBeVisible()
    await page.getByRole('button', { name: 'Stuck? Look in your pocket' }).click()
    await expect(page.getByRole('button', { name: 'Tap and say it' })).toBeInViewport({ ratio: 1 })
    await page.getByRole('button', { name: turn.phrase }).click()
  }
  await expect(page.getByText('You paid ₹55')).toBeVisible()
  expect(requests.map((r) => r.phraseId)).toEqual(['regular', 'ate', 'ok_give'])
})

for (const learn of LANGS) {
  test(`everything said at closing time in ${learn} fits a small phone`, async ({ page, context, baseURL }) => {
    const home = learn === 'ta' ? 'ml' : 'ta'
    await context.addCookies([{ name: 'pair', value: `${home}.${learn}`, url: baseURL! }])
    await openMarket(page, [{ kind: 'warmth' }, { kind: 'probe' }, { kind: 'probe' }, { kind: 'probe' }])
    await page.goto('/stall/evening')
    const { lastKilo } = learnPack(learn)
    for (const line of [lastKilo.open, lastKilo.warmed, lastKilo.rival_bids, lastKilo.rival_bids, lastKilo.theirs]) {
      const words = page.getByText(line.split('{price}')[0].trim(), { exact: false }).first()
      await expect(words).toBeInViewport({ ratio: 1 })
      if (line !== lastKilo.theirs) await speak(page)
    }
  })
}
