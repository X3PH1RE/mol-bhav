# Mol Bhav

Learn a new Indian language by haggling for vegetables, out loud.

An aunty on the phone whispers what to say in a language you know. You say it to the seller in the language you are learning, and the price moves with how well you do. Then her battery dies, and you haggle alone. In the afternoon you change sides and mind the stall, defending your price against a customer. At closing time she is back, bidding against you for the last kilo.

Built for the Sarvam year-end hackathon, 25 to 30 December 2026. Work in progress.

## Run it

You need Node.js 22 or later.

```bash
npm install
cp .env.example .env.local   # then fill in the keys
npm run dev
```

Open http://localhost:3000.

**Supabase:** run the files in `supabase/migrations` in order in the SQL editor, then turn on anonymous sign-ins and manual identity linking in the Authentication settings.

**Signing in**, in the same Supabase settings:

- **Addresses:** add `http://localhost:3000/auth/callback`, and the same path on the live site, to the redirect URLs.
- **Google:** create an OAuth client in the Google Cloud console with the callback address Supabase shows you, then turn on the Google provider with its id and secret.
- **Email codes:** put `{{ .Token }}` in both the "Change email address" and "Magic link" templates. Supabase's built-in email only reaches members of your own team, so add an SMTP service for anyone else.

**Sarvam:** `npm run speed` times a real turn, for about 3 credits. `npm run record` records the voices of all 11 languages, for about 80. To record only some, use `npm run record -- --lang=kn,hi`, for about 14.

**Languages:** any of the 11 can be learned from any other. Each one is a file in `src/content/packs`. They are drafts until a native speaker has read them: `npm run sheets` writes a sheet for each in `docs` (such as `docs/tamil-check.md`) to send to one.

## Checks

```bash
npm test              # rules, content and the database
npm run test:browser  # plays a round in Chrome
npm run lint
npm run typecheck
npm run build
```

## How it uses Sarvam

| Product | What it does here |
|---|---|
| Saaras v4 | Turns what the player says into text |
| Sarvam 105B | Works out what an unexpected remark means |
| Bulbul v4 | Gives the sellers and aunty their voices |

The price is always decided by the game's own rules in `src/engine`, never by the language model.
Player recordings are used to understand a turn and are never stored.
