# MyReads

Reading tracker for Arabic and English readers. This is the first pass: every screen in the design, built with static data.

Expo SDK 58 · React Native 0.88 · Expo Router · TypeScript · Zustand

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` for Android, `i` for iOS and `w` for web.

| Command             | What it does        |
| ------------------- | ------------------- |
| `npm run typecheck` | TypeScript          |
| `npm run lint`      | ESLint              |
| `npm run format`    | Prettier over `src` |

## Review every state

Settings › **Design states** lists all 187 states from the design's inventory, including errors, loading, offline and empty states, and opens each one. It appears in development builds only.

## Layout

| Folder           | Contents                                                           |
| ---------------- | ------------------------------------------------------------------ |
| `src/app`        | Routes. `(tabs)` is the main shell and `(auth)` is account access  |
| `src/components` | Shared UI. `sheets/` holds the sheets that several screens open    |
| `src/fixtures`   | Typed sample data                                                  |
| `src/lib`        | Turns fixtures into display values, plus search, dates and routing |
| `src/i18n`       | English and Arabic copy, plurals and dates                         |
| `src/store`      | Zustand store for app language and text size                       |
| `src/theme`      | Design tokens, fonts and icon paths                                |

## How this phase works

- Nothing is saved. Buttons that would change data close the sheet or move to the next screen.
- "Today" is fixed at 28 September 2026 (`src/lib/dates.ts`), as in the design.
- The cart travels in the route, for example `/cart?cart=l1x1,l5x1`.
- Language direction is applied by `DirectionRoot`, not `I18nManager`, so switching needs no restart.

## Book covers

Each book in `src/fixtures/books.ts` stores a verified `coverUrl`. `BookCover` loads that image and
nothing else goes over the network. It shows the design's typographic cover, drawn in the app, when
the address is missing, still loading or fails.

The addresses were looked up by hand in Google Books, then in Open Library for editions Google has
no cover for. Check a new address by eye before saving it, because Google returns a "no image"
picture instead of an error when a cover is missing.
