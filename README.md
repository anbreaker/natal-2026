# 🎄 Natal 2026

<p align="center">
  <b>Angular 22 · Signals · View Transitions · WebCrypto · Native CSS · Vite</b><br/>
  <i>A personalized, animated Christmas greeting that each recipient opens with a personal code</i>
</p>

---

<p align="center">
  <img src="https://img.shields.io/badge/Angular-22-red?logo=angular" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-blue?logo=typescript" />
  <img src="https://img.shields.io/badge/Vite-8-purple?logo=vite" />
  <img src="https://img.shields.io/badge/CSS-Native%20nesting-pink?logo=css3" />
  <img src="https://img.shields.io/badge/Signals-First-green" />
  <img src="https://img.shields.io/badge/i18n-ES%20%7C%20EN%20%7C%20PT-orange" />
</p>

<p align="center">
  <a href="https://github.com/Gentleman-Programming/gentle-ai">
    <img width="220" src="https://raw.githubusercontent.com/Gentleman-Programming/gentle-ai/main/docs/assets/brand/built-with-gentle-ai.png" alt="Built with Gentle-AI" />
  </a>
</p>

---

The 2026 edition of a Christmas greeting for friends and family. Each recipient types a personal code and the page lights up into their own message. Greetings are encrypted in the repository and decrypted in the browser, with no backend and no running costs. Built with Angular 22: standalone components, Signals, zoneless change detection, native CSS, View Transitions, Vite and Transloco-based i18n. Trilingual: Spanish (default), English (US) and Portuguese (PT).

<p align="center"><b>Live:</b> <a href="https://natal2026.rootdevs.es">natal2026.rootdevs.es</a></p>

https://github.com/user-attachments/assets/00d2c7ac-0061-4495-bde4-9149bb9f7014

## 🇬🇧 English

### 🧭 Overview

> Status: live at [natal2026.rootdevs.es](https://natal2026.rootdevs.es) for Christmas 2026. The encrypted code access, the living-room scene and every greeting are deployed.

- **A code opens the greeting**: five words such as `reno-faro-canela-siete-luna`. Case, accents and separators are ignored.
- **Encrypted, no backend**: the repository and the deployed site only hold ciphertext. Without the code, a greeting file reveals nothing.
- **One tab, one session**: the opened greeting survives a reload but is forgotten when the tab closes or the visitor closes it.
- **Language from the browser**: Spanish, English (US) or Portuguese (PT), with Spanish as the fallback. Every greeting is written in all three.
- **Christmas Eve lights up**: the access page shows a realistic, dark living room. When a valid code opens, the tree lights switch on and the greeting appears over a warm bokeh background.
- **Motion with care**: View Transitions between pages, all off under `prefers-reduced-motion`.

### 🤖 How this project is built

It is developed with AI coding agents using Organic-Driven Development with [gentle-ai](https://github.com/Gentleman-Programming/gentle-ai) and [Engram](https://github.com/Gentleman-Programming/engram) as persistent memory. Small changes stay light, substantial work gets a tracked task list (`odd/`, not versioned), and a human directs the work and reviews and merges every pull request. The scene images are generated with Gemini (Nano Banana).

### 🧱 Current stack

- Angular 22 (standalone, `OnPush`, signals, zoneless)
- TypeScript 6.0 in strict mode
- Native CSS (nesting, BEM, mobile-first), no preprocessor
- Vite 8 + `@analogjs/vite-plugin-angular` as the only build tool
- Web Crypto API (PBKDF2, HKDF, AES-GCM), in the browser and in Node
- Transloco 8
- Lora (titles) and Figtree (body), self-hosted with Fontsource: no font CDN
- Scene photos in AVIF with a WebP fallback, landscape and portrait
- Vitest 4 + JSDOM
- ESLint 10 + `angular-eslint`
- Prettier 3 + plugins for CSS order, attribute order and JSON keys

### 🔐 Greetings and encryption

1. Copy `greetings.example.json` to `greetings.local.json` and write one entry per greeting. `name` is a local label and is never published. `code` is optional.
   - **The general greeting** is the one entry whose `code` is `feliz-navidad-para-todos-vosotros` (`PUBLIC_GREETING_CODE`). Visitors without a code open it with the "No code? See the greeting" link, so that code is public on purpose; it only opens this greeting. It shows the shared title ("Merry Christmas"). The script warns if no entry uses it.
   - **A personal greeting** is one entry per person with its own code. Add `titles` (all three languages) to greet them by name, for example "Merry Christmas, Ana". The title is encrypted with the message.
   - **`signature`** (optional) is a name shown under the message next to the rootdevs logo, which links to rootdevs.es. The general greeting is signed this way.
2. Run `npm run greetings:encrypt`. It prints `name: code` for each recipient. It generates a code for every recipient without one and writes it back to the source, so codes stay stable across runs.
3. Commit `public/assets/greetings/` (ciphertext only) and hand each code out privately.

How it works: the code is normalized and stretched with PBKDF2-SHA-256 (600,000 iterations) into one 256-bit secret. HKDF splits it into the AES-GCM key and the public file name, so the browser fetches `<file name>.json` and decrypts it. A wrong code and a missing file look the same. The settings live in `src/app/features/access/const/access.const.ts`, and changing them invalidates every published greeting.

What it protects, and what it does not:

- Generated codes are five different words from a list of 256 (about 40 bits). Hand-written codes need five different words of three or more letters.
- Every guess costs the attacker the same 600,000 iterations it costs a visitor, offline and without limits.
- All greetings share one salt, so a single guess is tested against every published file at once. With more recipients, opening _some_ greeting gets cheaper.
- That is plenty for a Christmas greeting. Do not use it for real secrets.

`*.local.json` is git-ignored: **never commit `greetings.local.json`**, it holds the plaintext and the codes. Every run rebuilds `public/assets/greetings/` from scratch, so removed recipients disappear.

### 📊 Analytics and open counter

- **Web Analytics**: Vercel Web Analytics (cookieless) loads only in production builds, from `src/main.ts`.
- **Open counter**: after a greeting decrypts, the production app posts `{ id, receipt }` to `/api/greeting-opened` (`api/greeting-opened.ts`). The receipt is a third HKDF output of the code, so only someone who knew the code can produce it. The function checks it against the hashes in `api/_data/open-receipts.json`, written by `npm run greetings:encrypt`, and stores a count plus the first and last open time per greeting in Upstash for Redis. It stores no IP and nothing about the visitor.
- **Not counted**: the dev server (`npm run dev`) never reports opens, so rereading greetings locally is free.
- **Reading the counts**: link the project (`npx vercel link`), then put `KV_REST_API_URL` and `KV_REST_API_READ_ONLY_TOKEN` in `.env.local`. They are Sensitive in Vercel, so `vercel env pull` writes them blank: copy them from the Upstash dashboard. Then run `npm run greetings:opens`, which prints each recipient's name (from `greetings.local.json`) with its count.
- **Pausing**: set `GREETING_OPENS_PAUSED=true` in the Vercel production environment and redeploy. Genuine opens still get `204`, but nothing is stored. Remove the variable and redeploy to resume; existing counts are kept.

### 🏗️ Architecture

Screaming architecture: folders are named after the business domain, not after a technical layer.

```sh
src/
├── app/
│   ├── core/        # const, services, store, utils (app-wide singletons)
│   ├── features/    # access (code, encryption, guard), greeting, scene
│   ├── pages/       # routed screens: access, greeting
│   └── shared/      # domain-agnostic components and testing helpers
├── environments/
└── styles/
scripts/             # encrypt-greetings (runs on plain Node)
public/assets/
├── greetings/       # ciphertext only
├── i18n/
└── images/          # brand logo, scene photos
```

Path aliases: `@core`, `@features`, `@pages`, `@shared`, `@environments`, `@assets`, `@styles`.

### 🧠 Project best practices

- Code, comments and commits are written in English.
- Every component is standalone, uses `ChangeDetectionStrategy.OnPush`, `templateUrl` and `styleUrl`; no barrels.
- `inject()` instead of constructor injection, `input()` / `output()` signals, `@if` / `@for` control flow.
- No magic strings: repeated literals live in `*.const.ts` files; typed dictionaries replace `if`/`switch` chains.
- `any` is avoided; ESLint treats it as an error outside tests.

See [AGENTS.md](./AGENTS.md) for the full conventions.

### 📜 Scripts

```bash
# Install dependencies
npm install

# Local development
npm start                  # http://localhost:4200

# Tests
npm test
npm run test:watch
npm run test:ui

# Quality
npm run lint
npm run lint:fix
npm run format
npm run typecheck:scripts
npm run commit:validate -- "docs(readme): refresh"

# Greetings
npm run greetings:encrypt
npm run greetings:opens    # open counts per recipient (needs .env.local)

# Build and preview
npm run build              # production build into dist/
npm run preview
```

### ⚙️ Environment requirements

- Node.js `>= 22.19.0` (`.nvmrc` pins the version used in development)
- npm `>= 10.9.3`

### 🧪 Testing and quality

- Vitest runs in a `jsdom` environment, with Node's Web Crypto for the encryption tests.
- ESLint validates TypeScript, Angular HTML templates and JSON files.
- A parity test keeps the three translation files on the same keys.

### 🌍 i18n

- Translations live in `public/assets/i18n` (`es`, `en`, `pt`). Spanish is the default and the fallback.
- The language comes from the visitor's earlier choice, then from the browser.
- Dates, numbers and plurals use `Intl` with `es-ES`, `en-US` and `pt-PT`.

### 🚀 Deployment

Live at [natal2026.rootdevs.es](https://natal2026.rootdevs.es), hosted on Vercel (free plan). `main` is the production branch; `develop` and pull requests get preview deployments. `vercel.json` sets `vite build`, the `dist` output and the SPA rewrite, which leaves `/assets/` and `/api/` alone so a missing greeting answers 404 and the open counter function is reachable.

### 🧾 Commit convention

Conventional Commits, max 50 characters:

```sh
<type>(<scope>): <description>
```

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `ci`, `build`, `revert`.

```sh
feat(access): port code access flow
fix(access): ignore malformed session entries
docs(readme): make the readme trilingual
```

### 🌿 Branching

The repository follows Gitflow:

```sh
main       <- production
develop    <- integration (default branch, pull requests go here)
feature/*  <- new features
release/*  <- release preparation
hotfix/*   <- urgent fixes
```

---

## 🇪🇸 Español

### 🧭 Resumen

> Estado: publicado en [natal2026.rootdevs.es](https://natal2026.rootdevs.es) para la Navidad de 2026. El acceso con código cifrado, la escena del salón y todos los saludos están desplegados.

- **Un código abre el saludo**: cinco palabras como `reno-faro-canela-siete-luna`. Se ignoran mayúsculas, tildes y separadores.
- **Cifrado y sin backend**: el repositorio y la web publicada solo contienen texto cifrado. Sin el código, un archivo de saludo no revela nada.
- **Una pestaña, una sesión**: el saludo abierto sobrevive a una recarga, pero se olvida al cerrar la pestaña o al cerrarlo.
- **Idioma del navegador**: castellano, inglés (EE. UU.) o portugués (PT), con el castellano como respaldo. Cada saludo se escribe en los tres.
- **Nochebuena se enciende**: la página de acceso muestra un salón realista a oscuras. Al abrir un código válido, se encienden las luces del árbol y el saludo aparece sobre un fondo cálido desenfocado.
- **Movimiento con cuidado**: View Transitions entre páginas, todo desactivado con `prefers-reduced-motion`.

### 🤖 Cómo se construye este proyecto

Se desarrolla con agentes de IA usando Organic-Driven Development con [gentle-ai](https://github.com/Gentleman-Programming/gentle-ai) y [Engram](https://github.com/Gentleman-Programming/engram) como memoria persistente. Los cambios pequeños se mantienen ligeros, el trabajo sustancial lleva una lista de tareas (`odd/`, sin versionar) y una persona dirige el trabajo y revisa y fusiona cada pull request. Las imágenes de la escena están generadas con Gemini (Nano Banana).

### 🧱 Stack actual

- Angular 22 (standalone, `OnPush`, signals, zoneless)
- TypeScript 6.0 en modo estricto
- CSS nativo (nesting, BEM, mobile-first), sin preprocesador
- Vite 8 + `@analogjs/vite-plugin-angular` como única herramienta de build
- Web Crypto API (PBKDF2, HKDF, AES-GCM), en el navegador y en Node
- Transloco 8
- Lora (títulos) y Figtree (texto), alojadas con Fontsource: sin CDN de tipografías
- Fotos de la escena en AVIF con respaldo WebP, en horizontal y vertical
- Vitest 4 + JSDOM
- ESLint 10 + `angular-eslint`
- Prettier 3 + plugins para el orden de CSS, de atributos y de claves JSON

### 🔐 Saludos y cifrado

1. Copia `greetings.example.json` a `greetings.local.json` y escribe una entrada por saludo. `name` es una etiqueta local y nunca se publica. `code` es opcional.
   - **El saludo general** es la entrada cuyo `code` es `feliz-navidad-para-todos-vosotros` (`PUBLIC_GREETING_CODE`). Quien no tenga código lo abre con el enlace «¿No tienes código? Ver la felicitación», así que ese código es público a propósito; solo abre este saludo. Muestra el título común («Feliz Navidad»). El script avisa si ninguna entrada lo usa.
   - **Un saludo personal** es una entrada por persona con su propio código. Añade `titles` (los tres idiomas) para saludarla por su nombre, por ejemplo «Feliz Navidad, Ana». El título se cifra junto con el mensaje.
   - **`signature`** (opcional) es un nombre que se muestra bajo el mensaje junto al logo de rootdevs, que enlaza a rootdevs.es. El saludo general va firmado así.
2. Ejecuta `npm run greetings:encrypt`. Muestra `nombre: código` por cada destinatario. Genera un código para quien no tenga y lo guarda en el origen, así los códigos no cambian entre ejecuciones.
3. Commitea `public/assets/greetings/` (solo texto cifrado) y entrega cada código en privado.

Cómo funciona: el código se normaliza y se estira con PBKDF2-SHA-256 (600 000 iteraciones) hasta un secreto de 256 bits. HKDF lo divide en la clave AES-GCM y el nombre público del archivo, así el navegador descarga `<nombre>.json` y lo descifra. Un código erróneo y un archivo inexistente se ven igual. La configuración está en `src/app/features/access/const/access.const.ts`, y cambiarla invalida todos los saludos publicados.

Qué protege y qué no:

- Los códigos generados son cinco palabras distintas de una lista de 256 (unos 40 bits). Los escritos a mano necesitan cinco palabras distintas de tres letras o más.
- Cada intento le cuesta al atacante las mismas 600 000 iteraciones que a un visitante, sin conexión y sin límites.
- Todos los saludos comparten la sal, así que un intento se prueba contra todos los archivos a la vez. Con más destinatarios, abrir _algún_ saludo sale más barato.
- Es más que suficiente para un saludo navideño. No lo uses para secretos reales.

`*.local.json` está ignorado por git: **nunca commitees `greetings.local.json`**, contiene los textos y los códigos. Cada ejecución reconstruye `public/assets/greetings/` desde cero, así que los destinatarios eliminados desaparecen.

### 📊 Analítica y contador de aperturas

- **Web Analytics**: Vercel Web Analytics (sin cookies) solo se carga en los builds de producción, desde `src/main.ts`.
- **Contador de aperturas**: cuando un saludo se descifra, la app de producción envía `{ id, receipt }` a `/api/greeting-opened` (`api/greeting-opened.ts`). El recibo es una tercera salida HKDF del código, así que solo puede generarlo quien conocía el código. La función lo compara con los hashes de `api/_data/open-receipts.json`, que escribe `npm run greetings:encrypt`, y guarda en Upstash for Redis un contador y la primera y la última apertura de cada saludo. No guarda IPs ni nada del visitante.
- **Lo que no cuenta**: el servidor de desarrollo (`npm run dev`) nunca informa de aperturas, así que releer los saludos en local no suma.
- **Leer los contadores**: vincula el proyecto (`npx vercel link`) y pon `KV_REST_API_URL` y `KV_REST_API_READ_ONLY_TOKEN` en `.env.local`. En Vercel son variables Sensitive y `vercel env pull` las deja vacías: cópialas del panel de Upstash. Después ejecuta `npm run greetings:opens`, que muestra el nombre de cada destinatario (de `greetings.local.json`) con su contador.
- **Pausar el conteo**: crea `GREETING_OPENS_PAUSED=true` en el entorno de producción de Vercel y redespliega. Las aperturas válidas siguen recibiendo `204`, pero no se guarda nada. Para reanudarlo, borra la variable y redespliega; los contadores existentes se conservan.

### 🏗️ Arquitectura

Screaming architecture: las carpetas se nombran por el dominio de negocio, no por una capa técnica.

```sh
src/
├── app/
│   ├── core/        # const, services, store, utils (singletons de toda la app)
│   ├── features/    # access (código, cifrado, guard), greeting, scene
│   ├── pages/       # pantallas con ruta: access, greeting
│   └── shared/      # componentes agnósticos del dominio y utilidades de test
├── environments/
└── styles/
scripts/             # encrypt-greetings (se ejecuta con Node)
public/assets/
├── greetings/       # solo texto cifrado
├── i18n/
└── images/          # logo de la marca, fotos de la escena
```

Alias de rutas: `@core`, `@features`, `@pages`, `@shared`, `@environments`, `@assets`, `@styles`.

### 🧠 Buenas prácticas del proyecto

- El código, los comentarios y los commits se escriben en inglés.
- Todos los componentes son standalone, usan `ChangeDetectionStrategy.OnPush`, `templateUrl` y `styleUrl`; sin barrels.
- `inject()` en lugar de inyección por constructor, signals `input()` / `output()`, control flow `@if` / `@for`.
- Sin strings mágicos: los literales repetidos viven en archivos `*.const.ts`; los diccionarios tipados sustituyen a cadenas de `if`/`switch`.
- Se evita `any`; ESLint lo trata como error fuera de los tests.

Las convenciones completas están en [AGENTS.md](./AGENTS.md).

### 📜 Scripts

```bash
# Instalar dependencias
npm install

# Desarrollo local
npm start                  # http://localhost:4200

# Tests
npm test
npm run test:watch
npm run test:ui

# Calidad
npm run lint
npm run lint:fix
npm run format
npm run typecheck:scripts
npm run commit:validate -- "docs(readme): refresh"

# Saludos
npm run greetings:encrypt
npm run greetings:opens    # aperturas por destinatario (necesita .env.local)

# Build y preview
npm run build              # build de producción en dist/
npm run preview
```

### ⚙️ Requisitos de entorno

- Node.js `>= 22.19.0` (`.nvmrc` fija la versión usada en desarrollo)
- npm `>= 10.9.3`

### 🧪 Testing y calidad

- Vitest corre en un entorno `jsdom`, con el Web Crypto de Node para los tests de cifrado.
- ESLint valida TypeScript, las plantillas HTML de Angular y los archivos JSON.
- Un test de paridad mantiene los tres archivos de traducción con las mismas claves.

### 🌍 i18n

- Las traducciones están en `public/assets/i18n` (`es`, `en`, `pt`). El castellano es el idioma por defecto y el de respaldo.
- El idioma sale de la elección previa del visitante y, si no la hay, del navegador.
- Fechas, números y plurales usan `Intl` con `es-ES`, `en-US` y `pt-PT`.

### 🚀 Despliegue

Publicado en [natal2026.rootdevs.es](https://natal2026.rootdevs.es), alojado en Vercel (plan gratuito). `main` es la rama de producción; `develop` y los pull requests generan despliegues de preview. `vercel.json` fija `vite build`, la salida `dist` y la reescritura SPA, que deja fuera `/assets/` y `/api/` para que un saludo inexistente responda 404 y la función del contador sea accesible.

### 🧾 Convención de commits

Conventional Commits, máximo 50 caracteres:

```sh
<type>(<scope>): <description>
```

Tipos permitidos: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `ci`, `build`, `revert`.

```sh
feat(access): port code access flow
fix(access): ignore malformed session entries
docs(readme): make the readme trilingual
```

### 🌿 Branching

El repositorio sigue Gitflow:

```sh
main       <- producción
develop    <- integración (rama por defecto, aquí van los pull requests)
feature/*  <- nuevas funcionalidades
release/*  <- preparación de versiones
hotfix/*   <- correcciones urgentes
```

---

## 🇵🇹 Português

### 🧭 Resumo

> Estado: publicado em [natal2026.rootdevs.es](https://natal2026.rootdevs.es) para o Natal de 2026. O acesso com código cifrado, a cena da sala e todas as mensagens estão publicados.

- **Um código abre a mensagem**: cinco palavras como `reno-faro-canela-siete-luna`. Maiúsculas, acentos e separadores são ignorados.
- **Cifrado e sem _backend_**: o repositório e o site publicado só contêm texto cifrado. Sem o código, um ficheiro de mensagem não revela nada.
- **Um separador, uma sessão**: a mensagem aberta sobrevive a um recarregamento, mas é esquecida ao fechar o separador ou ao fechá-la.
- **Idioma do navegador**: espanhol, inglês (EUA) ou português (PT), com o espanhol como alternativa. Cada mensagem é escrita nos três.
- **A Consoada acende-se**: a página de acesso mostra uma sala realista às escuras. Quando um código válido abre, as luzes da árvore acendem-se e a mensagem aparece sobre um fundo quente desfocado.
- **Movimento com cuidado**: _View Transitions_ entre páginas, tudo desativado com `prefers-reduced-motion`.

### 🤖 Como este projeto é construído

É desenvolvido com agentes de IA através de _Organic-Driven Development_ com o [gentle-ai](https://github.com/Gentleman-Programming/gentle-ai) e o [Engram](https://github.com/Gentleman-Programming/engram) como memória persistente. As alterações pequenas mantêm-se leves, o trabalho substancial tem uma lista de tarefas (`odd/`, não versionada) e uma pessoa dirige o trabalho e revê e faz _merge_ de cada _pull request_. As imagens da cena são geradas com o Gemini (Nano Banana).

### 🧱 _Stack_ atual

- Angular 22 (_standalone_, `OnPush`, _signals_, _zoneless_)
- TypeScript 6.0 em modo estrito
- CSS nativo (_nesting_, BEM, _mobile-first_), sem pré-processador
- Vite 8 + `@analogjs/vite-plugin-angular` como única ferramenta de _build_
- Web Crypto API (PBKDF2, HKDF, AES-GCM), no navegador e no Node
- Transloco 8
- Lora (títulos) e Figtree (texto), alojadas com Fontsource: sem CDN de tipos de letra
- Fotos da cena em AVIF com alternativa WebP, na horizontal e na vertical
- Vitest 4 + JSDOM
- ESLint 10 + `angular-eslint`
- Prettier 3 + _plugins_ para a ordem de CSS, de atributos e de chaves JSON

### 🔐 Mensagens e cifra

1. Copia `greetings.example.json` para `greetings.local.json` e escreve uma entrada por mensagem. `name` é uma etiqueta local e nunca é publicada. `code` é opcional.
   - **A mensagem geral** é a entrada cujo `code` é `feliz-navidad-para-todos-vosotros` (`PUBLIC_GREETING_CODE`). Quem não tiver código abre-a com a ligação «Não tens código? Ver a mensagem», por isso esse código é público de propósito; só abre esta mensagem. Mostra o título comum («Feliz Natal»). O _script_ avisa se nenhuma entrada o usar.
   - **Uma mensagem pessoal** é uma entrada por pessoa com o seu próprio código. Acrescenta `titles` (os três idiomas) para a cumprimentar pelo nome, por exemplo «Feliz Natal, Ana». O título é cifrado com a mensagem.
   - **`signature`** (opcional) é um nome mostrado sob a mensagem junto ao logótipo da rootdevs, que liga a rootdevs.es. A mensagem geral é assinada assim.
2. Executa `npm run greetings:encrypt`. Mostra `nome: código` para cada destinatário. Gera um código para quem não tiver e guarda-o na origem, para que os códigos não mudem entre execuções.
3. Faz _commit_ de `public/assets/greetings/` (só texto cifrado) e entrega cada código em privado.

Como funciona: o código é normalizado e esticado com PBKDF2-SHA-256 (600 000 iterações) até um segredo de 256 bits. O HKDF divide-o na chave AES-GCM e no nome público do ficheiro, e o navegador descarrega `<nome>.json` e decifra-o. Um código errado e um ficheiro inexistente parecem iguais. A configuração está em `src/app/features/access/const/access.const.ts`, e alterá-la invalida todas as mensagens publicadas.

O que protege e o que não protege:

- Os códigos gerados são cinco palavras diferentes de uma lista de 256 (cerca de 40 bits). Os escritos à mão precisam de cinco palavras diferentes com três ou mais letras.
- Cada tentativa custa ao atacante as mesmas 600 000 iterações que custa a um visitante, sem ligação e sem limites.
- Todas as mensagens partilham o mesmo sal, por isso uma tentativa é testada contra todos os ficheiros ao mesmo tempo. Com mais destinatários, abrir _alguma_ mensagem fica mais barato.
- É mais do que suficiente para uma mensagem de Natal. Não o uses para segredos reais.

`*.local.json` é ignorado pelo git: **nunca faças _commit_ de `greetings.local.json`**, contém os textos e os códigos. Cada execução reconstrói `public/assets/greetings/` do zero, por isso os destinatários removidos desaparecem.

### 📊 Analítica e contador de aberturas

- **Web Analytics**: o Vercel Web Analytics (sem _cookies_) só é carregado nos _builds_ de produção, a partir de `src/main.ts`.
- **Contador de aberturas**: quando uma mensagem é decifrada, a aplicação de produção envia `{ id, receipt }` para `/api/greeting-opened` (`api/greeting-opened.ts`). O recibo é uma terceira saída HKDF do código, por isso só o pode gerar quem conhecia o código. A função compara-o com os _hashes_ de `api/_data/open-receipts.json`, escritos por `npm run greetings:encrypt`, e guarda no Upstash for Redis um contador e a primeira e a última abertura de cada mensagem. Não guarda IPs nem nada sobre o visitante.
- **O que não conta**: o servidor de desenvolvimento (`npm run dev`) nunca comunica aberturas, por isso reler as mensagens localmente não soma.
- **Ler os contadores**: liga o projeto (`npx vercel link`) e coloca `KV_REST_API_URL` e `KV_REST_API_READ_ONLY_TOKEN` em `.env.local`. Na Vercel são variáveis Sensitive e o `vercel env pull` deixa-as vazias: copia-as do painel do Upstash. Depois executa `npm run greetings:opens`, que mostra o nome de cada destinatário (de `greetings.local.json`) com o seu contador.
- **Pausar a contagem**: cria `GREETING_OPENS_PAUSED=true` no ambiente de produção da Vercel e volta a fazer _deploy_. As aberturas válidas continuam a receber `204`, mas nada é guardado. Para retomar, apaga a variável e volta a fazer _deploy_; os contadores existentes mantêm-se.

### 🏗️ Arquitetura

_Screaming architecture_: as pastas têm o nome do domínio de negócio, não de uma camada técnica.

```sh
src/
├── app/
│   ├── core/        # const, services, store, utils (singletons de toda a app)
│   ├── features/    # access (código, cifra, guard), greeting, scene
│   ├── pages/       # ecrãs com rota: access, greeting
│   └── shared/      # componentes agnósticos do domínio e utilitários de teste
├── environments/
└── styles/
scripts/             # encrypt-greetings (corre com Node)
public/assets/
├── greetings/       # só texto cifrado
├── i18n/
└── images/          # logótipo da marca, fotos da cena
```

_Aliases_ de caminhos: `@core`, `@features`, `@pages`, `@shared`, `@environments`, `@assets`, `@styles`.

### 🧠 Boas práticas do projeto

- O código, os comentários e os _commits_ são escritos em inglês.
- Todos os componentes são _standalone_, usam `ChangeDetectionStrategy.OnPush`, `templateUrl` e `styleUrl`; sem _barrels_.
- `inject()` em vez de injeção por construtor, _signals_ `input()` / `output()`, _control flow_ `@if` / `@for`.
- Sem _strings_ mágicas: os literais repetidos vivem em ficheiros `*.const.ts`; dicionários tipados substituem cadeias de `if`/`switch`.
- Evita-se `any`; o ESLint trata-o como erro fora dos testes.

As convenções completas estão em [AGENTS.md](./AGENTS.md).

### 📜 _Scripts_

```bash
# Instalar dependências
npm install

# Desenvolvimento local
npm start                  # http://localhost:4200

# Testes
npm test
npm run test:watch
npm run test:ui

# Qualidade
npm run lint
npm run lint:fix
npm run format
npm run typecheck:scripts
npm run commit:validate -- "docs(readme): refresh"

# Mensagens
npm run greetings:encrypt
npm run greetings:opens    # aberturas por destinatário (precisa de .env.local)

# Build e preview
npm run build              # build de produção em dist/
npm run preview
```

### ⚙️ Requisitos de ambiente

- Node.js `>= 22.19.0` (`.nvmrc` fixa a versão usada em desenvolvimento)
- npm `>= 10.9.3`

### 🧪 Testes e qualidade

- O Vitest corre num ambiente `jsdom`, com o Web Crypto do Node para os testes de cifra.
- O ESLint valida TypeScript, os _templates_ HTML do Angular e os ficheiros JSON.
- Um teste de paridade mantém os três ficheiros de tradução com as mesmas chaves.

### 🌍 i18n

- As traduções estão em `public/assets/i18n` (`es`, `en`, `pt`). O espanhol é o idioma por omissão e a alternativa.
- O idioma vem da escolha anterior do visitante e, se não existir, do navegador.
- Datas, números e plurais usam `Intl` com `es-ES`, `en-US` e `pt-PT`.

### 🚀 _Deploy_

Publicado em [natal2026.rootdevs.es](https://natal2026.rootdevs.es), alojado na Vercel (plano gratuito). `main` é o ramo de produção; `develop` e os _pull requests_ geram _deploys_ de pré-visualização. `vercel.json` define `vite build`, a saída `dist` e a reescrita SPA, que deixa de fora `/assets/` e `/api/` para que uma mensagem inexistente responda 404 e a função do contador esteja acessível.

### 🧾 Convenção de _commits_

_Conventional Commits_, no máximo 50 caracteres:

```sh
<type>(<scope>): <description>
```

Tipos permitidos: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `ci`, `build`, `revert`.

```sh
feat(access): port code access flow
fix(access): ignore malformed session entries
docs(readme): make the readme trilingual
```

### 🌿 _Branching_

O repositório segue o Gitflow:

```sh
main       <- produção
develop    <- integração (ramo por omissão, os pull requests vão aqui)
feature/*  <- novas funcionalidades
release/*  <- preparação de versões
hotfix/*   <- correções urgentes
```

---

<p align="center">
  Built with ⚡ Angular + ❤️ anbreaker
</p>
