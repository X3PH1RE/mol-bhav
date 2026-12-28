import { expect, test, type Page } from '@playwright/test'
import { CODE, OLD_FRIEND, openMarket } from './market'

type Market = Awaited<ReturnType<typeof openMarket>>

/** A guest who bought tomatoes for ₹55 today. */
function tomatoesBought({ day, khata }: Market) {
  day.morning = { asked: 80, paid: 55, helped: true }
  day.stickers = ['first_bargain']
  khata.deals = [{ day: khata.today, stall: 'morning', paid: 55 }]
  khata.best.morning = 55
  khata.stickers = ['first_bargain']
  khata.phrases = ['ate', 'less', 'ok_give'].map((id) => ({ id, days: [{ day: khata.today, helped: true }] }))
}

async function signUp(page: Page, email: string) {
  await page.getByLabel('Or use your email').fill(email)
  await page.getByRole('button', { name: 'Send code' }).click()
  await page.getByLabel(`Code sent to ${email}`).fill(CODE)
  await page.getByRole('button', { name: 'Open my khata' }).click()
}

test('a guest saves their progress from the results', async ({ page }) => {
  const market = await openMarket(page)
  tomatoesBought(market)
  await page.goto('/results')
  await page.getByRole('link', { name: 'Save my progress' }).click()

  await expect(page.getByRole('heading', { name: 'Save your progress' })).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveText(['1 sticker', '3 phrases', '₹25 saved'])
  await expect(page.getByText('We save your progress, never your voice.')).toBeVisible()
  await signUp(page, 'new@example.com')

  await expect(page.getByRole('heading', { name: 'Your khata', exact: true })).toBeVisible()
  await expect(page.getByText('₹25', { exact: true }).first()).toBeVisible()
  expect(market.account.merges).toEqual([])
})

test('a wrong code can be put right', async ({ page }) => {
  await openMarket(page)
  await page.goto('/signup')
  await page.getByLabel('Or use your email').fill('new@example.com')
  await page.getByRole('button', { name: 'Send code' }).click()
  const code = page.getByLabel('Code sent to new@example.com')
  await code.fill('999999')
  await page.getByRole('button', { name: 'Open my khata' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'That code is wrong or too old' })).toBeVisible()
  await code.fill(CODE)
  await page.getByRole('button', { name: 'Open my khata' }).click()
  await expect(page).toHaveURL('/khata')
})

test('someone who already has a khata brings their guest progress into it', async ({ page }) => {
  const market = await openMarket(page)
  await page.goto('/signup')
  await signUp(page, OLD_FRIEND)
  await expect(page.getByRole('heading', { name: 'Your khata', exact: true })).toBeVisible()
  expect(market.account.merges).toHaveLength(1)
  const claims = JSON.parse(Buffer.from(market.account.merges[0].split('.')[1], 'base64url').toString())
  expect(claims.guest).toBe(true)

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Your khata', exact: true })).toBeVisible()
  expect(market.account.merges).toHaveLength(1)
})

test('guest progress that did not come across can be fetched again', async ({ page }) => {
  const market = await openMarket(page)
  market.account.mergeFailures = 1
  await page.goto('/signup')
  await signUp(page, OLD_FRIEND)
  await expect(page.getByText('What you earned as a guest is not here yet.')).toBeVisible()
  await page.getByRole('button', { name: 'Bring it over' }).click()
  await expect(page.getByText('What you earned as a guest is not here yet.')).toBeHidden()
  expect(market.account.merges).toHaveLength(2)
})

test('Google is asked to come back to us', async ({ page }) => {
  await openMarket(page)
  await page.route('http://google.test/**', (route) => route.fulfill({ body: 'Google' }))
  await page.goto('/signup')
  await page.getByRole('button', { name: 'Continue with Google' }).click()
  await expect(page).toHaveURL('http://google.test/?back=http://localhost:3200/auth/callback')
})

test('coming back from Google without signing in says so', async ({ page }) => {
  await openMarket(page)
  await page.goto('/auth/callback?error=access_denied')
  await expect(page).toHaveURL('/signup?problem=google')
  await expect(page.getByText('Google did not finish signing you in.')).toBeVisible()
})

test('the khata is for accounts, and sign-up is for guests', async ({ page }) => {
  const market = await openMarket(page)
  await page.goto('/khata')
  await expect(page).toHaveURL('/signup')
  await expect(page.getByRole('heading', { name: 'Open your khata' })).toBeVisible()
  market.account.guest = false
  await page.goto('/signup')
  await expect(page).toHaveURL('/khata')
})

test('the khata shows what has been earned', async ({ page }) => {
  const market = await openMarket(page)
  tomatoesBought(market)
  market.account.guest = false
  market.account.name = 'Asha Rao'
  market.khata.days = ['2026-12-25', '2026-12-26', '2026-12-27']
  market.khata.phrases[0].days = [
    { day: '2026-12-26', helped: false },
    { day: '2026-12-27', helped: false },
  ]
  await page.goto('/market')
  await page.getByRole('link', { name: 'My khata' }).click()
  await expect(page.getByRole('heading', { name: "Asha's khata" })).toBeVisible()
  await expect(page.getByRole('heading', { name: '3 market days in a row' })).toBeVisible()
  await expect(page.getByText('Know it')).toHaveCount(1)
  await expect(page.getByText('Practise today')).toHaveCount(2)
  await expect(page.getByRole('img', { name: 'First bargain, ₹25' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Going solo, not earned yet' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})

test('deleting a khata asks first, and then starts from the welcome', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'pair', value: 'hi.kn', url: baseURL! }])
  const market = await openMarket(page)
  market.account.guest = false
  await page.goto('/khata')
  await page.getByRole('button', { name: 'Delete my khata' }).click()
  await page.getByRole('button', { name: 'Keep it' }).click()
  expect(market.account.deleted).toBe(false)
  await page.getByRole('button', { name: 'Delete my khata' }).click()
  await page.getByRole('button', { name: 'Delete everything' }).click()
  await expect(page.getByRole('link', { name: 'Start' })).toBeVisible()
  expect(market.account.deleted).toBe(true)
})

test('signing in on a new device opens the language they were learning', async ({ page }) => {
  const market = await openMarket(page)
  market.account.pair = { home: 'en', learn: 'ta' }
  await page.goto('/')
  await page.getByRole('link', { name: 'I already have an account' }).click()
  await expect(page).toHaveURL(/signup/)
  await signUp(page, OLD_FRIEND)
  await expect(page.getByText('Learning தமிழ்')).toBeVisible()
})
