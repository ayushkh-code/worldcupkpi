# Priority World Cup

Run your business priorities through a World Cup-style tournament bracket and discover what actually matters most.

16 parameters across 4 categories compete in a full group stage (round robin) and knockout bracket — same format as the FIFA World Cup, but with your business priorities instead of national teams.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## How it works

1. **Setup** — Edit the 4 categories and 16 parameters, then start the tournament.
2. **Group stage** — 24 head-to-head matchups (6 per group). Pick winners, margins, or draws. Live standings update after each match.
3. **Knockout stage** — Top 2 from each group advance. Quarterfinals → Semifinals → Third place playoff → Final. Draws trigger a penalty shootout.
4. **Results** — Full ranked list from champion (#1) to last place (#16), with insights for the top priorities.

All state lives in React memory — refreshing the page resets everything.

## Tech stack

- Vite + React + TypeScript
- Tailwind CSS
- Framer Motion (transitions)
- canvas-confetti (champion celebration)

## Build

```bash
npm run build
npm run preview
```

The `dist/` folder contains the static site ready for deployment.

## Deploy

### Vercel

1. Push this project to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) and import the repo.
3. Vercel auto-detects Vite — no config needed. Build command: `npm run build`, output directory: `dist`.
4. Deploy. You get a public URL instantly.

Or use the CLI:

```bash
npm i -g vercel
vercel
```

### Netlify

1. Push this project to a GitHub repository.
2. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import an existing project**.
3. Build command: `npm run build`, publish directory: `dist`.
4. Deploy.

Or drag-and-drop the `dist/` folder onto the Netlify dashboard after running `npm run build`.

## License

MIT
