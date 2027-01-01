# Wild Apex

A single-player, turn-based wildlife battler for desktop and mobile browsers. Choose a starter, recruit 19 species and take on 18 encounters across four regions.

## Run locally

Use Node.js 22 and npm. Run `npm install` followed by `npm run dev` and open [localhost:3000](http://localhost:3000).

For static hosting, run `npm run build` and serve the contents of `out/` at the web root. A local example is `python -m http.server 4199 --bind 127.0.0.1 --directory out`.

## Play

- Choose Wild Boar for stuns, Warthog for speed or Hyena for armor breaks. The stat icons indicate health, attack and speed.
- Pick a rival, then use Basic Attack to charge one signature. A yellow bolt indicates a charged skill. Defend reduces physical damage by 40% until the fighter's next turn. Auto can take over either during a battle or on a replay.
- Win the first encounter to earn enough for a second starter. Buy in Shop, then deploy in Squad. Remove your last fighter and select a replacement to swap a full lineup.
- Wins award 40 tokens per tier. Losses award 8. The flag abandons a battle without rewards. Mission bonuses apply once, automatically.
- Tier weights are 2, 3, 4 and 5. Field up to three distinct animals. Capacity starts at 4 and grows to 6, 9, 11 and 12 as regions fall. Defeat each prehistoric boss before purchasing it.
- The browser stores progress per origin under `wild-apex-v1`. Reloading discards unfinished battles. Settings supports JSON export and confirmed reset. Export is a readable snapshot, with no in-game import or cloud sync.

## Verify

Run `bash scripts/validate-specs.sh`, `npm test`, `npm run typecheck` and `npm run build`. For browser checks, run `npx playwright install chromium`, start the game locally and run `npm run e2e`. Set `GAME_URL` for another origin and `CHROME_CHANNEL=chrome` for installed Chrome.

## Architecture

The App Router renders the page and imports the public game entry point. The client owns interaction and audio. The feature's combat module resolves actions with explicit random rolls. Progress handles squad, economy and rewards. Zustand persists validated progress, excluding active combat. Static catalogs and the save contract use Zod. No backend or authentication is required.

See the [project brief](wild_fight_game_project_spec.md), [feature specs](specs/features), [contract](specs/contracts/game-data-contract.md), [ADR](docs/adr/0001-turn-based-combat-and-local-persistence.md) and [change bundle](specs/changes/2027-01-01-wild-apex).

## Credits

The game uses original generated wildlife artwork, [Barlow Condensed](public/OFL.txt), customized [shadcn/ui](licenses/shadcn.txt) primitives, Lucide icons and the [architecture guidelines kit](licenses/architecture-guidelines-kit.txt).
