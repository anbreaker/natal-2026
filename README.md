# Natal 2026

Interactive Christmas greeting for 2026. Each recipient enters a personal code and sees an animated, personalized greeting in Spanish, English or Portuguese.

## Stack

Angular 22 (zoneless, signals) · Vite 8 · Vitest 4 · Transloco · native CSS · View Transitions API.

## Getting started

Requires Node `>=22.19` (see `.nvmrc`).

```bash
npm install
npm run dev
```

The app runs at `http://localhost:4200/`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with HMR |
| `npm run build` | Production build into `dist/` |
| `npm test` | Unit tests (Vitest) |
| `npm run test:watch` | Tests in watch mode |
| `npm run lint` / `lint:fix` | ESLint for code, templates and JSON |
| `npm run format` | Prettier |
| `npm run commit:validate -- "<msg>"` | Checks a Conventional Commit message |

## Conventions

See [AGENTS.md](./AGENTS.md).
