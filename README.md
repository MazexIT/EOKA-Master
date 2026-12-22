# EOKA Master

An unofficial helper for Rust players: items and crafting, raid calculator, bases, electricity, monuments,
binds and maps. Ukrainian by default, with English and Russian.

The app is being rewritten from a single HTML file into React and TypeScript. The foundation is in place and
sections are moved over one at a time.

## Run it

Node.js 22.12 or newer is required.

```sh
npm install
npm run dev
```

| Command                 | What it does                                           |
| ----------------------- | ------------------------------------------------------ |
| `npm run build`         | Website, in `dist/`                                    |
| `npm run build:offline` | One HTML file that works offline, in `dist-offline/`   |
| `npm test`              | Unit tests                                             |
| `npm run test:e2e`      | Browser tests on desktop and phone sizes (build first) |
| `npm run lint`          | Code checks                                            |

The first browser test run needs `npx playwright install chromium`.

## Structure

- `src/app` - layout, navigation, routes
- `src/features` - one folder per section
- `src/lib` - logic without React: saved data, share codes, calculators
- `src/ui` - shared components
- `src/i18n` - translations

## Rules worth knowing

- Saved data and share codes are untrusted input. Both go through a zod schema before use.
- Text is rendered through React only. Raw HTML is blocked by a lint rule.
- Every translation key must exist in all three languages; TypeScript checks this.

## Game data

`src/data` holds items, loot and our own icons. Names, recipes and drop chances come from the official
[Rust Wiki](https://wiki.facepunch.com/rust/), February 2026. Five recipes missing there (three rockets, SAM ammo, Tesla coil) were
checked against several current sites in December 2026. Item descriptions are left out because that text
belongs to Facepunch. `src/lib/gameData.test.ts` checks the files.

## Licence

The code is under the [MIT licence](LICENSE). Rust belongs to Facepunch Studios, see [NOTICE](NOTICE).

The interface font is [Commissioner](https://github.com/kosbarts/Commissioner), used under the SIL Open Font License 1.1.
