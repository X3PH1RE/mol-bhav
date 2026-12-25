import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'
import { GUEST_COOKIE, GUEST_COOKIE_AGE } from '@/data/guest'
import { sessionClient } from '@/data/server'
import { finishGoogle } from './google'

export async function GET(request: NextRequest) {
  const { auth } = await sessionClient()
  const { to, guest } = await finishGoogle(request.nextUrl.searchParams, {
    exchange: async (code) => !(await auth.exchangeCodeForSession(code)).error,
    guestToken: async () => (await auth.getSession()).data.session?.access_token ?? null,
    signIn: async () => {
      const redirectTo = `${request.nextUrl.origin}/auth/callback`
      const { data } = await auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo, skipBrowserRedirect: true },
      })
      return data.url
    },
  })
  if (guest) {
    // The khata reads this cookie to know that a merge is waiting, so it cannot be httpOnly.
    const secure = request.nextUrl.protocol === 'https:'
    ;(await cookies()).set(GUEST_COOKIE, guest, { path: '/', maxAge: GUEST_COOKIE_AGE, sameSite: 'lax', secure })
  }
  redirect(to)
}
