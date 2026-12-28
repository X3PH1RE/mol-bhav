import { expect, test, type Page } from '@playwright/test'
import { auntyCalls, openMarket } from './market'

/** What is left of a laptop screen once the browser has taken its share. */
const WINDOWS = [
  { width: 1520, height: 784 },
  { width: 1366, height: 650 },
]
const deal = { asked: 80, paid: 50, helped: false }

const say = async (page: Page) => {
  await page.getByRole('button', { name: 'Tap and say it' }).click()
  await page.waitForTimeout(600)
  await page.getByRole('button', { name: 'Listening' }).click()
  await page.getByText('You said').waitFor({ state: 'attached' })
}
const pocket = (page: Page) => page.getByRole('button', { name: 'Stuck?' }).click()

const SCREENS: Record<string, [path: string, ready: string, then?: (page: Page) => Promise<void>]> = {
  welcome: ['/', 'Start'],
  languages: ['/languages', 'Go to the market'],
  practice: ['/call', 'Pick up', (page) => auntyCalls(page, 3)],
  mission: ['/call', 'Pick up', (page) => auntyCalls(page, 2)],
  market: ['/market', 'Continue'],
  'first stall': [
    '/stall/morning',
    'Tap and say it',
    async (page) => {
      await say(page)
      // Her longest advice, with the player's own words still showing.
      await page.getByText('Now get the price down').waitFor()
    },
  ],
  'second stall': ['/stall/noon', 'Tap and say it', say],
  'second stall with the pocket open': [
    '/stall/noon',
    'Tap and say it',
    async (page) => {
      await say(page)
      await pocket(page)
    },
  ],
  'minding the stall': ['/stall/afternoon', 'Tap and say it'],
  'last kilo': [
    '/stall/evening',
    'Tap and say it',
    async (page) => {
      await say(page)
      await pocket(page)
    },
  ],
  battery: ['/battery', 'Haggle alone'],
}

for (const size of WINDOWS) {
  for (const [name, [path, ready, then]] of Object.entries(SCREENS)) {
    test(`${name} fits a ${size.width} by ${size.height} window`, async ({ page, context, baseURL }) => {
      await page.setViewportSize(size)
      if (path !== '/' && path !== '/languages')
        await context.addCookies([{ name: 'pair', value: 'en.kn', url: baseURL! }])
      const { day } = await openMarket(page, [
        { kind: 'warmth', phraseId: 'ate', heard: 'ಊಟ ಆಯ್ತಾ', meaning: 'Have you eaten?' },
      ])
      if (path === '/market') Object.assign(day, { morning: deal, noon: deal, afternoon: deal })
      await page.goto(path)
      await page
        .getByRole('button', { name: ready })
        .or(page.getByRole('link', { name: ready }))
        .first()
        .waitFor()
      await then?.(page)
      await page.waitForTimeout(500)
      if (process.env.SHOTS) {
        await page.screenshot({ path: `${process.env.SHOTS}/${name.replaceAll(' ', '-')}-${size.width}.png` })
      }
      const [width, height] = await page.evaluate(() => {
        const { scrollWidth, scrollHeight } = document.documentElement
        return [scrollWidth, scrollHeight]
      })
      expect(height).toBeLessThanOrEqual(size.height)
      expect(width).toBeLessThanOrEqual(size.width)
    })
  }
}
