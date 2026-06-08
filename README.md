# Dalal Albaijan — Portfolio

Interactive 3D portfolio. Built with React + Three.js.

## Deploy to Vercel (5 minutes on laptop, ~20 minutes on phone)

### Easiest mobile path: StackBlitz → GitHub → Vercel

1. Go to **stackblitz.com**, sign in with GitHub
2. Click "Open from disk" or upload these files
3. Click "Connect repository" — StackBlitz pushes everything to GitHub for you
4. Go to **vercel.com** → "Import Project" → pick the repo → Deploy
5. Done. Live URL in ~60 seconds.

### Laptop path

```bash
npm install
npm run dev      # local preview at localhost:5173
npm run build    # production build
```

Then either:
- Push to GitHub → import to Vercel
- Or use Vercel CLI: `npm i -g vercel && vercel`

## Stack

- React 18
- Vite
- Three.js (3D scene)
- No external CSS framework — all styles are inline/CSS-in-JS

## Fonts

Loaded from Google Fonts: Fraunces (display) + DM Sans (body).
