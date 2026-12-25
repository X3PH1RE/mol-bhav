# Mol Bhav

Learn a new Indian language by haggling for vegetables, out loud.

An aunty on the phone whispers what to say in a language you know. You say it to the seller in the language you are learning, and the price moves with how well you do. Then her battery dies, and you haggle alone.

Built for the Sarvam year-end hackathon, 25 to 30 December 2026. Work in progress.

## Run it

You need Node.js 22 or later.

```bash
npm install
cp .env.example .env.local   # then fill in the keys
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
npm test            # rules and content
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
