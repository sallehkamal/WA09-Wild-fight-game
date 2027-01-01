# Turn-based combat and local persistence
## Status
Accepted
## Context
The project requires fast offline-capable turns with static hosting and deterministic tests.
## Decision
Use Next.js static export and a client game island. Resolve each action with pure TypeScript and explicit random input. Use Zustand persist with Zod validation for durable local progress. Leave combat transient and settle outcomes in a single update.
## Consequences
Reloading abandons active fights. Local progress can be edited and has no external value. A server-authoritative simulation would support competitive play but adds infrastructure and requires connectivity. The separate kit ADR 0001 governs feature structure.
