import { expect, test, type Page } from '@playwright/test'
import { learnPack } from '../src/content'
import { LANGS } from '../src/voice/lang'
import { openMarket } from './market'

const offer = (page: Page, amount: number) =>
  expect(page.getByRole('img', { name: `${amount} rupees on the other` })).toBeVisible()

async function speak(page: Page) {
  await page.getByRole('button', { name: 'Tap and say it' }).click()
  await page.waitForTimeout(600)
  await page.getByRole('button', { name: 'Listening' }).click()
}

const note = (page: Page) => page.getByRole('button', { name: 'Stuck? Look at his note' })

/** Taps a phrase on the note, once the answer to the last turn has folded it away. */
async function tap(page: Page, phraseId: string, first = false) {
  if (!first) await note(page).click()
  const { text } = learnPack('kn').selling.find((p) => p.id === phraseId)!
  await page.getByRole('button', { name: text }).click()
}

test('the stall is handed over after the bananas, and a good sale goes in the bag', async ({ page }) => {
  const { day, requests } = await openMarket(page, [
    { kind: 'warmth' },
    { kind: 'praise' },
    { kind: 'hold' },
    { kind: 'hold' },
    { kind: 'offer', amount: 55 },
  ])
  day.morning = { asked: 80, paid: 55, helped: true }
  await page.goto('/market')
  await expect(page.getByRole('link', { name: 'Haggle alone' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Start selling' })).toHaveCount(0)

  day.noon = { asked: 80, paid: 45, helped: false }
  await page.reload()
  await page.getByRole('link', { name: 'Start selling' }).click()
  await expect(page.getByRole('img', { name: 'Your customer' })).toBeVisible()
  await offer(page, 30)
  await expect(page.getByText('These cost you ₹35 a kilo')).toBeVisible()
  await speak(page)
  await expect(page.getByText('she has guests tonight')).toBeVisible()
  await expect(page.getByText('5 turns left')).toBeVisible()
  await expect(page.getByText('These cost you')).toHaveCount(0)
  for (const amount of [40, 45, 50]) {
    await speak(page)
    await offer(page, amount)
  }
  await speak(page)
  await expect(page.getByRole('heading', { name: 'You sold at ₹55' })).toBeVisible()
  await expect(page.getByText("That's ₹20 more than they cost")).toBeVisible()
  await expect(page.getByRole('link', { name: 'On to closing time' })).toHaveAttribute('href', '/stall/evening')
  // The note is open for the first turn only.
  expect(requests.map((r) => r.helped)).toEqual([true, false, false, false, false])

  await page.goto('/market')
  await expect(page.getByText('You sold at ₹55')).toBeVisible()
  await page.getByRole('link', { name: "Today's bag" }).click()
  await expect(page.getByRole('heading', { name: 'You saved ₹60' })).toBeVisible()
  await expect(page.getByText('Cost ₹35, so you made ₹20')).toBeVisible()
})

test("Manju anna's note teaches the new phrases and says them aloud", async ({ page }) => {
  const { requests } = await openMarket(page)
  const spoken = page.waitForRequest('**/audio/kn/phrases/cooking.mp3')
  await page.goto('/stall/afternoon')
  await offer(page, 30)
  await expect(page.getByRole('button', { name: 'Tap and say it' })).toBeInViewport({ ratio: 1 })
  await tap(page, 'cooking', true)
  await spoken
  await tap(page, 'very_fresh')
  await offer(page, 40)
  await tap(page, 'take_it')
  await expect(page.getByRole('heading', { name: 'You sold at ₹40' })).toBeVisible()
  expect(requests.map((r) => r.phraseId)).toEqual(['cooking', 'very_fresh', 'take_it'])
  await page.getByRole('button', { name: 'Again' }).click()
  await offer(page, 30)
  await expect(note(page)).toHaveCount(0)
})

test('taking the first offer is shown as a loss', async ({ page }) => {
  await openMarket(page)
  await page.goto('/stall/afternoon')
  await tap(page, 'take_it', true)
  await expect(page.getByRole('heading', { name: 'You sold at ₹30' })).toBeVisible()
  await expect(page.getByText("That's ₹5 less than they cost")).toBeVisible()
  await page.goto('/results')
  await expect(page.getByRole('heading', { name: 'You minded the stall' })).toBeVisible()
  await expect(page.getByText('Cost ₹35, so you lost ₹5')).toBeVisible()
  // Manju anna comes first, and aunty is still there to help.
  await expect(page.getByText('Manju anna has tomatoes too')).toBeVisible()
  await page.getByRole('link', { name: 'Next stall' }).click()
  await expect(page).toHaveURL(/stall\/morning/)
})

test('saying no three times in a row sends her away', async ({ page }) => {
  await openMarket(page)
  await page.goto('/stall/afternoon')
  await tap(page, 'not_less', true)
  await offer(page, 35)
  await tap(page, 'not_less')
  await offer(page, 40)
  await tap(page, 'not_less')
  await expect(page.getByRole('heading', { name: 'She walked away' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'To the market' })).toBeVisible()
})

test('the khata shows the best profit on its sticker', async ({ page }) => {
  const { account, khata } = await openMarket(page)
  account.guest = false
  khata.stickers = ['stall']
  khata.best.afternoon = 55
  khata.phrases = [{ id: 'cooking', days: [{ day: '2026-12-27', helped: true }] }]
  await page.goto('/khata')
  await expect(page.getByRole('img', { name: 'Mind the stall, ₹20' })).toBeVisible()
  await expect(page.getByText(learnPack('kn').selling[0].text)).toBeVisible()
})

for (const learn of LANGS) {
  test(`everything the customer says in ${learn} fits a small phone`, async ({ page, context, baseURL }) => {
    const home = learn === 'ta' ? 'ml' : 'ta'
    await context.addCookies([{ name: 'pair', value: `${home}.${learn}`, url: baseURL! }])
    const hold = { kind: 'hold' } as const
    const warmth = { kind: 'warmth' } as const
    await openMarket(page, [hold, hold, hold, warmth, warmth, { kind: 'accept' }])
    await page.goto('/stall/afternoon')
    const { sell } = learnPack(learn)
    const seen = async (line: string) => {
      const longest = line.split('{price}').sort((a, b) => b.length - a.length)[0]
      await expect(page.getByText(longest.trim()).first()).toBeInViewport({ ratio: 1 })
    }
    await seen(sell.open)
    await expect(page.getByRole('button', { name: 'Tap and say it' })).toBeInViewport({ ratio: 1 })
    await speak(page)
    await seen(sell.raise)
    await speak(page)
    await offer(page, 40)
    await speak(page)
    await seen(sell.leave)
    await page.getByRole('button', { name: 'Again' }).click()
    for (const line of [sell.secret, sell.refuse, sell.sold]) {
      await speak(page)
      await seen(line)
    }
  })
}
