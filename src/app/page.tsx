import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { PAIR_COOKIE } from '@/data/languages'
import { Welcome } from '@/screens/Welcome'

/** The languages are only remembered once someone has been through the welcome. */
export default async function Page() {
  if ((await cookies()).get(PAIR_COOKIE)?.value) redirect('/market')
  return <Welcome />
}
