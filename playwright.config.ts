import { defineConfig, devices } from '@playwright/test'

const PORT = 3200

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'line',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    permissions: ['microphone'],
    launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] },
  },
  webServer: [
    { command: 'node e2e/supabase.mjs', port: 3201, reuseExistingServer: !process.env.CI },
    {
      command: `npm run build && npx next start -p ${PORT}`,
      port: PORT,
      timeout: 180_000,
      reuseExistingServer: !process.env.CI,
      // The tests answer calls to this address from the browser. The server above answers our own server.
      env: {
        NEXT_PUBLIC_SUPABASE_URL: 'http://localhost:3201',
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'test',
        SUPABASE_SECRET_KEY: 'test',
        NEXT_PUBLIC_EMAIL_CODES: 'on',
      },
    },
  ],
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 640 } } }],
})
