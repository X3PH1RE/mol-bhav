import { expect, test } from '@playwright/test'
import { homePack, learnPack } from '../src/content'
import { LANGS } from '../src/voice/lang'
import { NAMES } from '../src/voice/names'
import { openMarket } from './market'

const ROUND = [{ kind: 'warmth', phraseId: 'ate' }, { kind: 'counter', phraseId: 'less' }, { kind: 'accept' }] as const

test('any language can be picked on either side, and the same one swaps them', async ({ page }) => {
  await openMarket(page)
  await page.goto('/')
  const tile = (name: string) => page.getByRole('button', { name, exact: true })
  for (const lang of LANGS) await expect(tile(NAMES[lang].name)).toBeEnabled()
  await tile(NAMES.kn.name).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(tile(NAMES.hi.name)).toHaveAttribute('aria-pressed', 'true')
  for (const lang of LANGS) await expect(tile(NAMES[lang].name)).toBeEnabled()
})

test('a language nobody has checked says so', async ({ page }) => {
  await openMarket(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: NAMES.ta.name, exact: true }).click()
  await expect(page.getByText('Tamil is in beta. A native speaker is yet to check it.')).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('button', { name: 'Enter the market' })).toBeInViewport({ ratio: 1 })
})

for (const { home, learn } of [
  { home: 'en', learn: 'ta' },
  { home: 'hi', learn: 'en' },
] as const) {
  test(`a full round in ${learn} for someone who speaks ${home}`, async ({ page }) => {
    await openMarket(page, [...ROUND])
    await page.goto('/')
    await page.getByRole('button', { name: NAMES[home].name, exact: true }).click()
    await page.getByRole('button', { name: 'Next' }).click()
    await page.getByRole('button', { name: NAMES[learn].name, exact: true }).click()
    await page.getByRole('button', { name: 'Enter the market' }).click()
    await page.getByRole('link', { name: 'Start haggling' }).click()

    await expect(page.getByText(homePack(home).aunty.ask_food)).toBeVisible()
    for (const id of ['ate', 'less', 'ok_give']) {
      await expect(page.getByText(learnPack(learn).phrases.find((p) => p.id === id)!.text).first()).toBeVisible()
      await page.getByRole('button', { name: 'Tap and say it' }).click()
      await page.waitForTimeout(600)
      await page.getByRole('button', { name: 'Listening' }).click()
    }
    await expect(page.getByText('You paid ₹55')).toBeVisible()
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
