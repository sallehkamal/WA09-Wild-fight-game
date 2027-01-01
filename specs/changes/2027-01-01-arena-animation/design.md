# Animated arena
## Architecture Alignment
The game client owns the stage, sprite frames and action timing. The arena hook dispatches the existing store play operation at contact. It holds a pre-action snapshot for display until recovery. The pure engine remains independent of animation, DOM state, and timers. No dependency or architectural rule changes.
## Contract Changes
No changes to src/features/game/combat.ts, src/features/game/useGame.ts or persisted data. Use unit slots as stable identities. Derive displayed damage from actual before and after HP. The motion setting and system preference both suppress movement.
