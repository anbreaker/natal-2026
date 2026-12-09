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
| `npm run greetings:encrypt` | Encrypts the greetings (see below) |
| `npm run typecheck:scripts` | Type-checks `scripts/` |

## Greetings

Each recipient opens their greeting with a personal code. Greetings are encrypted before they are published, so a leaked file or URL reveals nothing without the code. There is no backend.

1. Copy `greetings.example.json` to `greetings.local.json` and write one entry per recipient. `name` is a local label and is never published. `code` is optional.
2. Run `npm run greetings:encrypt`. It prints `name: code` for each recipient. It generates a 5-word code for every recipient without one and writes it back to the source, so codes stay stable across runs.
3. Commit `public/assets/greetings/` (ciphertext only) and hand each code out privately.

How it works: the code is normalized (case, accents and separators are ignored) and stretched with PBKDF2-SHA-256 (600k iterations). That single derivation yields both the AES-GCM key and the public file name. The settings live in `src/app/features/access/const/access.const.ts`, and changing them invalidates every published greeting.

`*.local.json` is git-ignored: **never commit `greetings.local.json`**, it holds the plaintext and the codes. Every run rebuilds `public/assets/greetings/` from scratch, so removed recipients disappear.

## Conventions

See [AGENTS.md](./AGENTS.md).
