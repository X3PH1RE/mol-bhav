import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { CHALLENGE, openMarket } from './market'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

async function problems(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  return violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`)
}

/** Every page, and something on it that shows it has finished loading. */
const PAGES = [
  ['/', '', 'heading'],
  ['/languages', '', 'heading'],
  ['/call', '', 'heading'],
  ['/market', 'Haggle again', 'link'],
  ['/stall/morning', 'Tap and say it', 'button'],
  ['/stall/noon', 'Tap and say it', 'button'],
  ['/stall/afternoon', 'Tap and say it', 'button'],
  ['/stall/evening', 'Tap and say it', 'button'],
  ['/battery', 'Haggle alone', 'link'],
  ['/results', 'Show off my sticker', 'link'],
  ['/share', '', 'heading'],
  ['/signup', '', 'heading'],
  ['/khata', '', 'heading'],
  [`/c/${CHALLENGE.code}`, '', 'heading'],
] as const

for (const size of [
  { width: 360, height: 640 },
  { width: 1280, height: 800 },
]) {
  for (const [path, name, role] of PAGES) {
    test(`${path} can be used by everyone at ${size.width}px`, async ({ page }) => {
      await page.setViewportSize(size)
      const { day, khata, account } = await openMarket(page)
      day.morning = day.noon = { asked: 80, paid: 55, helped: true }
      day.afternoon = { asked: 60, paid: 55, helped: true }
      day.stickers = khata.stickers = ['first_bargain', 'solo', 'stall', 'rival']
      khata.phrases = [{ id: 'ate', days: [{ day: '2026-12-27', helped: true }] }]
      account.guest = path !== '/khata'
      await page.goto(path)
      await expect(page.getByRole(role, name ? { name } : {}).first()).toBeAttached()
      await page.waitForLoadState('networkidle')
      expect(await problems(page)).toEqual([])
    })
  }
}

test('a whole round can be played with only the keyboard', async ({ page }) => {
  await openMarket(page)
  /** Presses Tab until something with this name has the focus, then Enter. */
  const press = async (name: string | RegExp) => {
    const target = page.getByRole('button', { name }).or(page.getByRole('link', { name }))
    await expect(target).toBeVisible()
    // Buttons wait while someone is talking.
    await expect(target).not.toHaveAttribute('aria-disabled', 'true')
    for (let i = 0; i < 40; i++) {
      if (await target.evaluate((element) => element === document.activeElement)) return page.keyboard.press('Enter')
      await page.keyboard.press('Tab')
    }
    throw new Error(`Tab never reached ${name}`)
  }
  await page.goto('/')
  await press('Start')
  await press('Go to the market')
  await press('Pick up')
  await press('Next')
  await press('Next')
  await press('Skip the call')
  for (const price of [70, 55, 50]) {
    await press("Can't talk now? Say it for me")
    await expect(page.getByRole('img', { name: `${price} rupees on the other` })).toBeVisible()
  }
  await press("Can't talk now? Say it for me")
  await expect(page.getByRole('heading', { name: 'You paid ₹50' })).toBeVisible()
  await press('Next stall')
  await expect(page).toHaveURL(/battery/)
})
