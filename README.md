# Threefold Passage

A playable browser puzzle kata inspired by **Order of the Sinking Star**, specifically its Hearty Heroes of Hauling family: one hero pushes, one automatically pulls, and another automatically swaps places with visible objects. Seven original passages teach these interactions and combine them. Original CSS artwork, characters, level layouts and presentation; no copied game assets.

## Play locally

Requires Node.js 22 or later. No packages or build step required.

```sh
npm start
```

Open **http://127.0.0.1:5217**. This server binds only to the local Mac. Override with `PORT=5220 npm start` if needed. The browser edition is also available on GitHub Pages.

## Controls and objective

- **Arrow keys / WASD**: move the selected hero. The Seer must swap with the first visible target in that direction; with no target, it walks one tile.
- **1–3**, hero cards, or a hero on the board: select an existing hero. Their abilities never change.
- **On-screen direction buttons**: the same movement rules as the keyboard. The Seer automatically exchanges places with the first crystal or other hero in that cardinal line of sight; walls stop sight. No modifier or toggle is needed or available.
- **Z / Undo**: rewind a successful move, including all moved objects and hero selection at that move.
- **R / Restart**: reset the current passage. **A little insight** gives a hint.
- Every hero must stand on a glowing **◎ exit** at once. In the seventh passage, a stationary watcher catches any hero in an orthogonally adjacent square after a move; undo or restart to recover. Crystals are obstacles, not targets. There is no timer or life limit; recover from a blocked layout with undo/restart. Any passage can be selected immediately.

Warden pushes one adjacent crystal or hero if the next tile is empty. Tether cannot push: when walking away, it automatically drags the object directly behind it. Seer cannot choose to walk past a valid swap: it walks only when no target is visible in the chosen direction. The paired passages require choosing who acts and when; the final passage includes all three heroes.

## Research and limits

Read [the sourced mechanics and evidence](docs/research.md), [design decisions](docs/spec.md), and [domain glossary](CONTEXT.md). The scope deliberately selects one verified puzzle family. It does **not** implement the original's four-world combination system, mirrors, beams, stone throwing, moving or ranged enemies, later classes, overworld, camera zoom, or narrative. Exact original keybindings and some object edge cases remain unknown. This is a study, not a clone or an official product.

Completion checks use the isolated localStorage key `threefold-passage.v1.completed`. Restart does not erase completion badges. The compulsory-swap correction preserves the existing key, passage order, layouts and earned badges. No other saves or browser storage are read or cleared. Movement history is session-local and resets on level changes/reload. The game works when storage is unavailable. All resources are local, with no analytics, external fonts, runtime dependencies, or network calls.

## Verification

```sh
npm run check
npm test
```

Tests cover push blocking and immutability, compulsory pulling, compulsory line-of-sight swaps, blocked/no-target movement and swap undo, movable companions, simultaneous exit occupancy, and authored solutions for all seven puzzles. [Acceptance and review evidence](docs/acceptance.md) records real Chrome input tests. Solutions are maintained in `tests/solutions.json` for reproducible reachability checks, not exposed as an in-game solve button.

The root `.gitignore` includes complete Linux, Windows and macOS Global templates fetched from [github/gitignore official main](https://github.com/github/gitignore/tree/main/Global) on 2026-10-15, followed by project-specific ignores.

## License

[MIT](LICENSE). Original game names belong to their respective owners. No affiliation with Thekla or Arc Games.

## Play online

[Play on GitHub Pages](https://intrepion.github.io/kata-inspired-by-order-of-the-sinking-star-codex-dot/). Return to the [Kata Arcade](https://intrepion.github.io/).

## TypeScript source

Run `npm ci`, `npm run typecheck`, `npm run build`, and `npm test` when editing the game. Commit the emitted JavaScript alongside the sources in `src/`; the static Pages entry uses that JavaScript directly.
