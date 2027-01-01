# Verification report

| Check | Result | Evidence |
| --- | --- | --- |
| Scope compliance | Pass | REQ-001 through REQ-014 cover the 19 species, 18 encounters, three bounties, preferences and local progress. |
| Boundaries | Pass | The root route consumes the public Game export. Shared primitives do not import game modules. Combat and economy do not use browser storage. There is no server or protected API. |
| Tests | Pass | 57 Vitest cases cover contracts, rules, effects, AI, roster and UI. Chrome checks cover desktop and mobile recruitment, auto, manual combat, persistence, export and reset. |
| Spec drift | Pass | Canonical features, save contract and ADR agree with the implemented scope. The spec validator, strict TypeScript and static production export pass. |

## Balance and reproducibility

All starters can win the first fight. Every encounter has a simulated victory within the applicable weight limit. The Komodo Pack uses 67% base HP and attack after simulated squads struggled at 82%. These checks establish a winning strategy, without measuring typical win rates.

Verification used Node 22, locally available dependencies and the official Zustand v5.0.8 sources compiled for the test environment. npm registry access was unavailable. A clean install and a lockfile remain unverified.
