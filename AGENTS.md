# AGENTS.md — Natal 2026

Interactive Christmas greeting for 2026: each recipient enters a personal code and sees a personalized, animated greeting. Successor of `natal-2025` (Angular 21 + SCSS + ngx-translate), rebuilt on the conventions of `framed-by-santi` and `anbreaker-angular-portfolio`. Focus of this edition: View Transitions and new animations.

## Stack

Angular 22 (standalone, zoneless, signals) · Vite 8 via `@analogjs/vite-plugin-angular` · Vitest 4 + jsdom · TypeScript 6 · ESLint 10 · Prettier 3 · Transloco · native CSS.

`angular.json` only exists for the `ng` CLI and schematics: Vite builds and serves the app.

## Screaming architecture

```text
src/app/
├── core/       # app-wide singletons: const, services, store, utils
├── features/   # one folder per business domain (greeting, access, ...)
│   └── <domain>/{components/<name>/,const,data,guards,models,services,store,utils}
├── pages/      # routed screens: thin, they only compose feature components
└── shared/     # domain-agnostic: components, directives, pipes, testing, utils
```

- A feature folder is named after the business domain, never after a technical layer.
- Suffixes: `.component.ts`, `.page.ts` (class `*PageComponent`), `.store.ts`, `.service.ts`, `.guard.ts`, `.pipe.ts`, `.directive.ts`, `.model.ts`, `.data.ts`, `.const.ts`. Specs live next to the file.
- No barrels (`index.ts`). Always `templateUrl` + `styleUrl`. Do not set `standalone: true` (it is the default).
- Path aliases: `@core @features @pages @shared @environments @assets @styles`. Keep them in sync in **three** places: `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`.

## Code rules

- Code, comments, commits and docs in English. Comments explain the _why_, not the _what_.
- Components with `ChangeDetectionStrategy.OnPush`; `inject()`, never constructor DI.
- `input()` / `output()` / `computed()`; `@if` / `@for` control flow; no NgModules.
- Host bindings in the `host` object, never `@HostBinding` / `@HostListener`. No `ngClass` / `ngStyle`.
- Store state: private `_x = signal()` exposed as `readonly x = this._x.asReadonly()`.
- RxJS only for HTTP and real streams; prefer native `fetch` for simple loads. Convert with `toSignal`. No `async` pipe.
- No `any` outside specs. Explicit return types. Descriptive lambda parameters.

### No magic strings

- Every repeated literal lives in a `*.const.ts` file: `as const` lists/objects plus a derived union type.
- Route paths come from `ROUTE_PATHS` (`core/const/routes.const.ts`); never write a path literal elsewhere.
- Translation keys live in templates or typed dictionaries, never built by string concatenation.

### Dictionaries instead of if/else or switch

Map a closed set of cases with a typed `Record<Union, T>` and look it up (`MAP[key] ?? DEFAULT`, default in its own constant). Use a dispatch table when the values are functions, and an ordered table with `find()` plus a named fallback for ranges. `Record<Union, T>` makes the compiler fail when a new case is not mapped.

## i18n

- Transloco, default and fallback language `es`, plus `en` and `pt` (`core/const/lang.const.ts`).
- Files in `public/assets/i18n/*.json`: camelCase keys namespaced per section, sorted (`jsonc/sort-keys`).
- `i18n-parity.spec.ts` fails if a language misses a key. Specs use `realTranslations()` from `shared/testing`.
- Dates, numbers and plurals through `Intl` with `LOCALE_BY_LANG`.

## Styles

- Native CSS (no Sass), flat BEM: `.block__element`. Native nesting only for `&:hover`, `&[attr]`, `@media`.
- **`&__element` does NOT work in plain CSS** and nothing (build, lint, tests) detects it.
- Mobile-first, mandatory: only `@media (min-width: 768|1024|1280px)`, `--touch-target: 2.75rem`, no horizontal overflow at 390px.
- Tokens in `src/styles/base/tokens.css`; no hard-coded colors, spacing or durations in components.

## Motion and View Transitions

- Route transitions: `withViewTransitions({ onViewTransitionCreated: skipSamePageTransitions })` in `app.config.ts`; query-only changes skip the transition (`core/utils/view-transition.ts`).
- Page-level animations live in `src/styles/base/view-transitions.css` (`::view-transition-old/new(root)`), timed with `--duration-*` and `--ease-*` tokens.
- Shared-element morphs: bind `[style.view-transition-name]` only on the element that moves, so a name is never duplicated on the page.
- Every animation and view transition has a `prefers-reduced-motion: reduce` fallback.
- Avoid gimmicks that hurt usability (custom cursors and the like).

## Tests

- Vitest + jsdom. Test behavior through the public interface (rendered DOM, signals), one spec per rule.
- Test-first (ODD): observe RED, then GREEN, then refactor.

## Workflow (ODD)

- Organic Driven Development: small tasks inline; large tasks get `odd/tasks/<feature>.md`.
- `odd/` stays **local**: never commit it and do not add it to `.gitignore`.
- Gitflow: `main`, `develop` (default), `feature/*`, `release/*`, `hotfix/*`. Always branch first.
- Conventional commits, max 50 chars, imperative, no period, no AI attribution (`npm run commit:validate -- "<msg>"`).
- No commit, push or PR without explicit permission.

## Setup gotchas

- `src/test-setup.ts` uses `BrowserTestingModule` / `platformBrowserTesting` (`platform-browser-dynamic` is deprecated in Angular 22).
- Use `import.meta.dirname`, not `__dirname`, in Vite 8 configs.
- `import.meta.env` needs `vite/client` in the base `tsconfig.json` types. Public env vars use the `NG_APP_` prefix and are typed in `src/environments/env.d.ts`.
- `perfectionist/sort-objects` excludes `*.component.ts` (conflicts with `custom/component-decorator-order`).
- `jsonc/sort-keys --fix` may need more than one pass on nested keys.
- `package-lock.json` is git-ignored: run `npm install` after every pull.
- Browser tabs driven by automation can report `document.hidden === true`: CSS transitions freeze and View Transitions throw `InvalidStateError`. Check `document.hidden` before blaming the code.
