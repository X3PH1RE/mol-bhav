import { expect, test } from '@playwright/test'
import { homePack, learnPack } from '../src/content'
import { LANGS, type Lang } from '../src/voice/lang'
import { NAMES } from '../src/voice/names'
import { openMarket, reachFirstStall } from './market'

const ROUND = [
  { kind: 'warmth', phraseId: 'ate' },
  { kind: 'counter', phraseId: 'less' },
  { kind: 'counter', phraseId: 'less' },
  { kind: 'accept' },
] as const

test('any language can be picked on either side, and the same one swaps them', async ({ page }) => {
  await openMarket(page)
  await page.goto('/languages')
  const tile = (question: string, lang: Lang) =>
    page.getByRole('region', { name: question }).getByRole('button', { name: NAMES[lang].name, exact: true })
  for (const lang of LANGS) await expect(tile('I speak', lang)).toBeEnabled()
  await tile('I speak', 'kn').click()
  await expect(tile('Teach me', 'hi')).toHaveAttribute('aria-pressed', 'true')
  for (const lang of LANGS) await expect(tile('Teach me', lang)).toBeEnabled()
  // The first answer can still be changed.
  await page.getByRole('button', { name: `Change ${NAMES.kn.name}` }).click()
  await expect(tile('I speak', 'kn')).toHaveAttribute('aria-pressed', 'true')
})

test('a language nobody has checked says so', async ({ page }) => {
  await openMarket(page)
  await page.goto('/languages')
  await page.getByRole('button', { name: NAMES.hi.name, exact: true }).click()
  await page.getByRole('button', { name: NAMES.ta.name, exact: true }).click()
  await expect(page.getByText('Tamil is in beta. A native speaker is yet to check it.')).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('button', { name: 'Go to the market' })).toBeInViewport({ ratio: 1 })
})

for (const { home, learn } of [
  { home: 'en', learn: 'ta' },
  { home: 'hi', learn: 'en' },
] as const) {
  test(`a full round in ${learn} for someone who speaks ${home}`, async ({ page }) => {
    await openMarket(page, [...ROUND])
    await reachFirstStall(page, { home, learn })

    await expect(page.getByText(homePack(home).aunty.ask_food)).toBeVisible()
    for (const id of ['ate', 'less', 'less', 'ok_give']) {
      await expect(page.getByText(learnPack(learn).phrases.find((p) => p.id === id)!.text).first()).toBeVisible()
      await page.getByRole('button', { name: 'Tap and say it' }).click()
      await page.waitForTimeout(600)
      await page.getByRole('button', { name: 'Listening' }).click()
    }
    await expect(page.getByText('You paid ₹50')).toBeVisible()
  })
}

for (const learn of LANGS) {
  test(`the ${learn} stall fits a small phone`, async ({ page, context, baseURL }) => {
    const home = learn === 'ml' ? 'ta' : 'ml'
    await context.addCookies([{ name: 'pair', value: `${home}.${learn}`, url: baseURL! }])
    await openMarket(page, [...ROUND])
    await page.goto('/stall/morning')
    await expect(page.getByText(homePack(home).aunty.ask_food)).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    await expect(page.getByRole('button', { name: 'Tap and say it' })).toBeInViewport({ ratio: 1 })
  })
}

test('a khata opened on a new device is in the languages last played', async ({ page, context }) => {
  const { account } = await openMarket(page)
  Object.assign(account, { guest: false, pair: { home: 'en', learn: 'ta' } })
  await page.goto('/khata')
  await expect(page.getByText(`Learning ${NAMES.ta.name}`)).toBeVisible()
  expect((await context.cookies()).find((c) => c.name === 'pair')?.value).toBe('en.ta')
})
