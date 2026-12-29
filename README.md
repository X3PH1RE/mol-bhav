# Mol Bhav

Learn a new Indian language by haggling for vegetables, out loud.

**Play it now: [molbhav.ashwinmenon.me](https://molbhav.ashwinmenon.me).** It is free, needs no account, and works on a phone or a laptop.

![Haggling for tomatoes with Manju anna, while aunty whispers what to say](docs/images/stall.png)

An aunty on the phone whispers what to say in a language you know. You say it out loud to the seller, in the language you are learning. The price falls with how well you haggle.

Then her battery dies.

| Welcome | Aunty calls | At the stall | The market |
|---|---|---|---|
| ![The welcome page, with a short haggle playing](docs/images/phone-welcome.png) | ![Sunita aunty telling the player not to pay more than ₹55](docs/images/phone-call.png) | ![Haggling with Manju anna on a phone](docs/images/phone-stall.png) | ![The market, with its four stalls](docs/images/phone-market.png) |

## One day at the market

Aunty rings first. She tells you what tomatoes should cost, and you try one phrase with her before you meet a seller.

| Stall | What happens | What it asks of you |
|---|---|---|
| **Morning:** tomatoes from Manju anna | Aunty whispers every line | Say it after her |
| **Noon:** bananas from Lakshmi akka | Aunty's phone is off, and if you overpaid this morning, Lakshmi has heard | Remember it on your own |
| **Afternoon:** mind the stall | You sell, and a customer haggles with you | Use the language from the other side |
| **Closing time:** the last kilo | That customer is back and bids against you | Win the seller over before the price climbs |

Everyone at the market has a secret, and being kind or curious brings it out. Manju anna wants to get home before the rain. Politeness gets a better price than arguing, as it does in a real market.

- **It shows whether you learned.** The results compare the price you got with aunty to the price you got alone. A phrase counts as known once you have said it without help on two different days.
- **You can play at once.** No account is needed. Sign up later and your stickers, phrases and savings come with you.
- **You can challenge a friend.** They get the same stall at the same asking price, and the lower price wins.
- **11 languages, 110 pairs.** Learn any of Hindi, English, Kannada, Tamil, Telugu, Malayalam, Bangla, Marathi, Gujarati, Punjabi and Odia from any other. A native speaker has checked the Kannada. The others are marked beta until one has.

Built for the Sarvam year-end hackathon, 25 to 30 December 2026.

## How it uses Sarvam

| Product | What it does here |
|---|---|
| **Saaras v4** | Turns what you say into text, primed with the phrases that fit the stall |
| **Sarvam 105B** | Works out what an unexpected remark means, and writes the seller's answer to small talk |
| **Bulbul v4** | Gives the sellers, the customer and aunty their voices |

A turn goes like this:

1. You tap, speak and tap again. Saaras writes down what you said.
2. If it matches a phrase the game knows, the move is clear at once. If not, Sarvam 105B sorts it into one of a few kinds, such as a kind word or a request for less.
3. The game's own rules in `src/engine` decide the price. **The language model never does**, so nobody can talk it into selling tomatoes for ₹1.
4. The seller answers with a recorded line, so there is no wait for speech. Only small talk is spoken fresh.

Voice recordings are used to understand a turn and are never stored.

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
- **Email codes:** put `{{ .Token }}` in both the "Change email address" and "Magic link" templates. Supabase's built-in email only reaches members of your own team, so add an SMTP service for anyone else, then set `NEXT_PUBLIC_EMAIL_CODES=on` to offer it. Until then only Google is shown.

**Sarvam:** `npm run speed` times a real turn, for about 3 credits. `npm run record` records the voices of all 11 languages, for about 80. To record only some, use `npm run record -- --lang=kn,hi`, for about 14.

**Languages:** any of the 11 can be learned from any other. Each one is a file in `src/content/packs`. All but Kannada are drafts until a native speaker has read them: `npm run sheets` writes a sheet for each in `docs` (such as `docs/tamil-check.md`) to send to one.

## Put it online

1. Create the Supabase project in Mumbai (`ap-south-1`). `vercel.json` runs the server there too, close to the players and to Sarvam.
2. Import the repository in Vercel and add every variable from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to the live address, so that link previews work.
3. Add the live address to Supabase, as described under signing in.

## Checks

```bash
npm test              # rules, content and the database
npm run test:browser  # plays a round in Chrome
npm run lint
npm run typecheck
npm run build
```
