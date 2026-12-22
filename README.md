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

## Building a new page

- Pick things from a grid and show a result: `PickerPage`, `PickGrid`, `Choice`, `Stepper` and `ItemSlots` in `src/ui`.
- Calculations go to `src/lib` with tests, so pages only show them. Costs come from `src/lib/crafting.ts`.
- A page keeps its own styles. Code that a second page needs moves to `src/ui` or `src/lib`; features do not import each other.

## Game data

`src/data` holds items, loot, raid targets and our own icons. Recipes, research, recycling, drop chances, damage and health come
from the game files through [rust-items-json](https://github.com/bobosneefdev/rust-items-json) (build 25824447, October 2026), with
the November and December 2026 changes applied. Teas and pies follow rust.wiki, December 2026. Ukrainian and Russian names
are ours. Weapon stats and everything else come from the official
[Rust Wiki](https://wiki.facepunch.com/rust/), February 2026. Paid looks of items that are already listed are left out. Raid counts
are calculated in `src/lib/raid.ts` and tested against published ones. Item descriptions are left out because that text
belongs to Facepunch. `src/lib/gameData.test.ts` checks the files.

## Licence

The code is under the [MIT licence](LICENSE). Rust belongs to Facepunch Studios, see [NOTICE](NOTICE).

The interface font is [Commissioner](https://github.com/kosbarts/Commissioner), used under the SIL Open Font License 1.1.
