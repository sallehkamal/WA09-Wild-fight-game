# Local battler
## Architecture Alignment
The static App Router page imports only the public Game entry point of src/features/game. Client components handle interaction. Domain functions depend on validated data and injected rolls, never React, timers or storage. The store handles persistence. Shared shadcn primitives have no game dependencies. This follows the feature-driven frontend ADR. Session and protected server field ADRs have no server surface here.
## Contract Changes
[Game data v1](../../contracts/game-data-contract.md) covers JSON, turn inputs and saves. No migration or network API. Reject invalid data at build time and show a recovery warning for damaged saves. See [combat ADR](../../../docs/adr/0001-turn-based-combat-and-local-persistence.md).
