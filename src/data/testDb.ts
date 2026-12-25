import { readdirSync, readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import type { Rpc } from './games'

/** The parts of a Supabase project that the migrations expect to find. */
const SUPABASE = `
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key, is_anonymous boolean not null default true);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated, service_role;
`

/** A real Postgres, in memory, with our migrations applied. For tests only. */
export async function testDb() {
  const db = await PGlite.create()
  await db.exec(SUPABASE)
  for (const file of readdirSync('supabase/migrations').sort()) {
    await db.exec(readFileSync(`supabase/migrations/${file}`, 'utf8'))
  }

  /** Calls a function as the server does, through the same role as the Supabase secret key. */
  const rpc: Rpc = async <T>(name: string, args: Record<string, unknown>) => {
    const names = Object.keys(args)
    const values = names.map((key) => {
      const value = args[key]
      return value !== null && typeof value === 'object' ? JSON.stringify(value) : value
    })
    return db.transaction(async (tx) => {
      await tx.exec('set local role service_role')
      const list = names.map((key, i) => `${key} => $${i + 1}`).join(', ')
      const { rows } = await tx.query<{ out: T }>(`select public.${name}(${list}) as out`, values)
      return rows[0].out
    })
  }

  const addUser = async (anonymous = true) => {
    const { rows } = await db.query<{ id: string }>(
      'insert into auth.users values (gen_random_uuid(), $1) returning id',
      [anonymous],
    )
    return rows[0].id
  }

  /** Runs a query as a signed-in player would from their browser. */
  const asPlayer = (user: string, sql: string) =>
    db.transaction(async (tx) => {
      await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [user])
      await tx.exec('set local role authenticated')
      return (await tx.query(sql)).rows
    })

  return { db, rpc, addUser, asPlayer }
}
