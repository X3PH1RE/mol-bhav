import { expect, test, type Page } from '@playwright/test'
import { homePack, learnPack } from '../src/content'
import { auntyCalls, chooseLanguages, openMarket } from './market'

const heading = (page: Page, name: string) => page.getByRole('heading', { name })
const practise = async (page: Page) => {
  await page.getByRole('button', { name: 'Tap and say it' }).click()
  await page.getByRole('button', { name: 'Listening' }).waitFor()
  await page.waitForTimeout(700)
  await page.getByRole('button', { name: 'Listening' }).click()
}
const toPractice = async (page: Page) => {
  await page.goto('/call')
  await page.getByRole('button', { name: 'Pick up' }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Next' }).click()
}

test('a new visitor meets aunty, says one phrase and lands at the first stall', async ({ page }) => {
  const { requests } = await openMarket(page)
  await page.goto('/')
  await expect(heading(page, 'Mol Bhav')).toBeVisible()
  await expect(page.getByText('Learn a new Indian language by haggling for vegetables, out loud.')).toBeVisible()
  await chooseLanguages(page)

  await expect(heading(page, 'Sunita aunty is calling')).toBeVisible()
  await page.getByRole('button', { name: 'Pick up' }).click()
  await expect(page.getByText(homePack('hi').aunty.hello)).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(heading(page, "Don't pay more than ₹55")).toBeVisible()
  await expect(page.getByText(homePack('hi').aunty.mission)).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByText(learnPack('kn').phrases.find(({ id }) => id === 'ate')!.text)).toBeVisible()
  await practise(page)
  await expect(page.getByText(homePack('hi').aunty.ready)).toBeVisible()
  // Practice stays on the phone.
  expect(requests).toEqual([])

  await page.getByRole('link', { name: 'Go to the stall' }).click()
  await expect(page).toHaveURL(/stall\/morning/)
  await expect(page.getByRole('img', { name: '80 rupees' })).toBeVisible()
})

test('the call can be skipped at every step', async ({ page }) => {
  await openMarket(page)
  await page.goto('/call')
  const skip = page.getByRole('link', { name: 'Skip the call' })
  await expect(skip).toBeInViewport({ ratio: 1 })
  await page.getByRole('button', { name: 'Pick up' }).click()
  await expect(skip).toBeInViewport({ ratio: 1 })
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: 'Next' }).click()
    await expect(skip).toBeInViewport({ ratio: 1 })
  }
  await skip.click()
  await expect(page).toHaveURL(/stall\/morning/)
})

for (const nothing of ['a muted microphone', 'a recording with no sound in it']) {
  test(`${nothing} asks for another try`, async ({ page }) => {
    await page.addInitScript((muted) => {
      navigator.mediaDevices.getUserMedia = async () => {
        const context = new AudioContext()
        const microphone = context.createMediaStreamDestination()
        if (muted) {
          const tone = context.createOscillator()
          const volume = context.createGain()
          volume.gain.value = 0
          tone.connect(volume).connect(microphone)
          tone.start()
        }
        return microphone.stream
      }
    }, nothing === 'a muted microphone')
    await openMarket(page)
    await toPractice(page)
    await practise(page)
    await expect(page.getByText("I couldn't hear you")).toBeVisible()
    await expect(page.getByRole('button', { name: 'Tap and say it' })).toBeVisible()
  })
}

test('saying no to the microphone does not stop anyone', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError'))
  })
  await openMarket(page)
  await toPractice(page)
  await page.getByRole('button', { name: 'Tap and say it' }).click()
  await expect(heading(page, 'No microphone, no problem')).toBeVisible()
  await page.getByRole('link', { name: 'Go to the stall' }).click()
  await expect(page).toHaveURL(/stall\/morning/)
})

test('hanging up while the microphone starts turns it off again', async ({ page }) => {
  await openMarket(page)
  await page.addInitScript(() => {
    const start = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    navigator.mediaDevices.getUserMedia = async (options) => {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      return Object.assign(window, { sound: await start(options) }).sound
    }
  })
  await toPractice(page)
  await page.getByRole('button', { name: 'Tap and say it' }).click()
  await page.getByRole('link', { name: 'Skip the call' }).click()
  await page.waitForURL('**/stall/morning*')
  const live = () =>
    page.evaluate(() => (window as unknown as { sound?: MediaStream }).sound?.getTracks().map((t) => t.readyState))
  await expect.poll(live).toEqual(['ended'])
})

test.describe('someone who has been here before', () => {
  test.beforeEach(({ context, baseURL }) => context.addCookies([{ name: 'pair', value: 'hi.kn', url: baseURL! }]))

  test('goes straight to the market, with the next stall one tap away', async ({ page }) => {
    const { day } = await openMarket(page)
    day.morning = day.noon = { asked: 80, paid: 55, helped: true }
    await page.goto('/')
    await expect(page).toHaveURL('/market')
    await page.getByRole('link', { name: 'Continue: mind the stall' }).click()
    await expect(page).toHaveURL(/stall\/afternoon/)
  })

  test('can change languages without another call from aunty', async ({ page, context }) => {
    await openMarket(page)
    await page.goto('/market')
    await page.getByRole('link', { name: 'Learning' }).click()
    await page.getByRole('button', { name: 'தமிழ்' }).filter({ visible: true }).last().click()
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page).toHaveURL('/market')
    expect((await context.cookies()).find(({ name }) => name === 'pair')?.value).toMatch(/ta/)
  })
})

test('someone with an account can sign in from the welcome, or come back to it', async ({ page }) => {
  await openMarket(page)
  await page.goto('/')
  await page.getByRole('link', { name: 'I already have an account' }).click()
  await expect(heading(page, 'Open your khata')).toBeVisible()
  await page.getByRole('link', { name: 'Not now' }).click()
  await expect(page.getByRole('link', { name: 'Start' })).toBeVisible()
})

for (const step of [0, 1, 2, 3]) {
  test(`step ${step} of the call fits a small phone in the longest language`, async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: 'pair', value: 'ml.ta', url: baseURL! }])
    await openMarket(page)
    await page.goto('/call')
    await page.getByRole('button', { name: 'Pick up' }).waitFor()
    if (step > 0) await auntyCalls(page, step)
    await page.waitForTimeout(300)
    const size = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.scrollHeight,
    ])
    expect(size[0]).toBeLessThanOrEqual(360)
    expect(size[1]).toBeLessThanOrEqual(640)
  })
}
