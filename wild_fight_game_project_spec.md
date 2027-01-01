# Project Specification & Codex Guide: `WA09-Wild-fight-game` (Wild Apex Squad Battler)

## 1. Vision & Objective
Build a browser-based, local-first **PvE Animal Squad Battler** (`WA09-Wild-fight-game`) where players start with one starter animal, fight AI-controlled villain squads across escalating tiers, earn tokens from battles and missions, and unlock/buy stronger modern and prehistoric apex predators to form multi-animal squads.

---

## 2. Step 0: Repo Initialization & Codex DevKit Rules (MANDATORY)
Before writing any application code, **Codex MUST** initialize `architecture-guidelines-kit` and strictly adhere to all rules defined in `AGENTS.md`, the SDD workflow, and the project guidelines:

```powershell
mkdir WA09-Wild-fight-game
cd WA09-Wild-fight-game
git init
irm https://raw.githubusercontent.com/Sallehhuddin95/architecture-guidelines-kit/main/install.ps1 | iex
```

### Mandatory Instructions for Codex
1. **Read & Obey `AGENTS.md` First:** Follow every coding standard, architectural boundary, and SDD rule installed by `architecture-guidelines-kit`.
2. **Spec-Driven Development (SDD) First:** Do **NOT** write or scaffold application code until canonical specifications are created in `specs/features/` and `specs/contracts/` (using EARS format `REQ-XXX` + `Given/When/Then` acceptance criteria) and Architecture Decision Records are created in `docs/adr/`.
3. **Validate Specs Before Coding:** Run `bash scripts/validate-specs.sh` and confirm it exits with code `0` before starting implementation.
4. **Strict Quality & UI Standards:**
   * **TypeScript Strict Mode:** `tsc --noEmit` must pass with zero errors.
   * **Naming Conventions:** `camelCase` for exported functions/hooks; `_camelCase` for file-private helpers.
   * **UI Components:** Use **`shadcn/ui`** for all interactive UI controls (buttons, cards, dialogs, tabs, badges, progress bars). Avoid raw `<button>` or `<input>` elements.
   * **Unit Testing (`Vitest`):** All combat formulas, status effects (Bleed, Venom, Constriction, Armor Break), AI targeting logic, token economy, and unlock rules must be covered by unit tests.

---

## 3. Animal Roster, Tiers & Signature Skills

Players start by choosing **1 free Tier 1 Starter**. All other animals are locked and must be unlocked/purchased using **Tokens** earned from battles and missions.

### Tier 1 — Starters & Pack Disruptors (Choose 1 Free at Start)
| Animal | Role | Signature Skill |
| :--- | :--- | :--- |
| **Wild Boar** | Disruptor | *Tusk Charge* — Fast strike with a chance to Stun. |
| **Warthog** | Disruptor | *Reckless Rush* — High-speed charge that pierces light defense. |
| **Hyena** | Debuffer | *Bone Crush* — Applies **Armor Break** (reduces enemy defense). |

### Tier 2 — Modern Apex & Specialists (Unlock with Tokens)
| Animal | Role | Signature Skill |
| :--- | :--- | :--- |
| **African Lion** | Brawler / Leader | *Pride Roar* — Buffs attack of all allied animals. |
| **Siberian Tiger** | Assassin / DPS | *Ambush Slash* — High crit rate + applies **Bleed** (DoT). |
| **Grizzly Bear** | Brawler | *Maul* — Heavy physical damage with self-defense buff. |
| **Elephant Seal** | Tank | *Blubber Slam* — High HP absorption + heavy knockback. |
| **Komodo Dragon** | Venom / Debuffer | *Venomous Bite* — Stacking **Poison/Venom** (DoT) + reduces enemy healing/defense. |

### Tier 3 — Heavyweight Titans & River Predators (High Token Cost)
| Animal | Role | Signature Skill |
| :--- | :--- | :--- |
| **Green Anaconda** | Control / Grappler | *Constriction* — Locks down 1 target for 1–2 turns (cannot act) + % Max HP damage. |
| **Nile Crocodile** | Armored Bruiser | *Ambush Snap* — High burst + passive *Thick Scales* (reduces physical damage). |
| **Polar Bear** | Heavy Brawler | *Frost Maul* — High HP and attack; deals bonus damage to stunned/slowed foes. |
| **Hippo** | Tank / Bruiser | *Crushing Jaw* — Massive single-target bite + high damage reduction. |
| **Rhino** | Tank / AoE | *Horn Stampede* — Hits all enemy squad members (AoE) + chance to Stun. |
| **Elephant** | Fortress Tank | *Seismic Stomp* — Highest HP pool + AoE Stomp that lowers enemy attack. |

### Tier 4 — Prehistoric & Apex Overlords (Endgame Boss Unlocks)
| Animal | Role | Signature Skill |
| :--- | :--- | :--- |
| **Saltwater Crocodile (Salty)** | Apex Executioner | *Death Roll* — Armor-piercing attack; deals double damage to targets below 50% HP. |
| **Saber-tooth (Smilodon)** | Apex Assassin | *Fatal Fang* — Extreme crit damage + heavy stacking **Bleed**. |
| **Ngandong Tiger** | Apex Assassin | *Colossal Pounce* — Ignores part of defense + guaranteed crit on bleeding targets. |
| **Atlas Lion** | Apex Leader | *Emperor's Roar* — Massive team-wide attack & defense buff + heavy cleave. |
| **American Lion** | Apex Brawler | *Ice Age Fury* — High-speed multi-strike that scales as its own HP drops. |

---

## 4. Core Gameplay Mechanics

### 4.1. Multi-Animal Squad System
* Players can deploy **up to 3 unlocked animals** in a single battle (e.g., Frontline Tank + DPS + Disruptor/Control).
* **Squad Capacity / Weight Limit:** Each animal has a Squad Weight (Tier 1 = `2`, Tier 2 = `3`, Tier 3 = `4`, Tier 4 = `5`). Players start with a Squad Capacity of `4` and expand it up to `12` by clearing Villain Tiers, preventing pure heavyweight spam early on and keeping Tier 1/2 animals strategically useful.

### 4.2. Combat Format (Turn-Based Squad RPG + Auto-Battle Toggle)
* **Turn Order:** Determined by each animal's `Speed` stat.
* **Actions per Turn:**
  1. **Basic Attack** (builds Energy/Cooldown).
  2. **Signature Skill** (uses Energy or Cooldown).
  3. **Defend** (reduces incoming damage by 40% for 1 turn).
* **Optional Auto-Battle Toggle:** Players can toggle AI-assisted auto-combat for faster token farming on cleared stages.
* **Status Effects Engine:** `Bleed`, `Venom/Poison`, `Armor Break`, `Stun`, `Constriction` (lockdown), `Attack Buff`, and `Enrage`.

### 4.3. PvE Campaign & Tier Villains (vs. Computer AI)
Each tier features distinct AI behavior patterns and biome themes:
1. **Tier 1 — Raiders & Scavengers (Savanna Outskirts):** Pack of Hyenas, Rogue Wild Boar, Warthog Trio. *AI targets lowest-HP player unit.*
2. **Tier 2 — Territory Kings & Swamp Ambush:** Alpha African Lion, Lone Siberian Tiger, Grizzly Bear, Bull Elephant Seal, and **Komodo Pack** (2 Komodo Dragons + 1 Wild Boar). *AI uses buffs/venom before burst attacks.*
3. **Tier 3 — Heavyweight Titans & Riverbank:** Musth Bull Elephant, Rampaging Rhino, Territorial Hippo, Polar Bear, and **River Ambush** (Nile Crocodile + Green Anaconda). *AI uses AoE and lockdown combos.*
4. **Tier 4 — Prehistoric & Apex Overlords (Endgame Bosses):** **Ancient Salty**, **Ngandong Tiger**, **Saber-tooth**, **Atlas Lion**, and **American Lion**.
   * **Boss 2-Phase Mechanic:** At `< 40% HP`, Boss enters **Enrage** (increased attack, visual warning indicator, altered skill rotation). Defeating a Tier 4 Boss unlocks it for purchase in the Shop.

### 4.4. Token Economy & Missions
* **Battle Rewards:** Tokens awarded on victory (scaled by Villain Tier) + small consolation tokens on defeat to avoid hard-locks.
* **Missions / Bounties:** Repeatable or milestone challenges (e.g., *"Win 3 battles using a Reptile"*, *"Defeat Rhino without losing an animal"*, *"Apply 10 stacks of Venom/Bleed"*) that grant bonus Tokens.

---

## 5. Tech Stack & Architecture (Browser-Only)

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | **Next.js (App Router, `output: 'export'`) + TypeScript (Strict)** | Static export, zero backend cost, fast load times on desktop and mobile. |
| **UI & Animation** | **Tailwind CSS + `shadcn/ui` + Lucide Icons + Framer Motion** | Clean 2D tactical arena cards, HP/status bars, hit-shake effects, and responsive layout. |
| **State & Persistence** | **Zustand (`persist` middleware to `localStorage`)** | Saves unlocked roster, token balance, squad formation, campaign progress, and missions locally. |
| **Validation** | **Zod** | Validates static game data (`animals.json`, `villains.json`, `missions.json`) and save-state schema. |
| **Testing** | **Vitest + React Testing Library** | Deterministic unit tests for the combat engine, status effects, AI logic, and shop economy. |

---

## 6. Phased SDD Roadmap for Codex

1. **Phase 1 (SDD Baseline — Must Pass `validate-specs.sh`):**
   * Create `specs/features/combat-engine-and-roster.md` (`REQ-001` – `REQ-008`).
   * Create `specs/features/campaign-economy-and-missions.md` (`REQ-009` – `REQ-014`).
   * Create `specs/contracts/game-data-contract.md` and `docs/adr/0001-turn-based-combat-and-local-persistence.md`.
   * Run `bash scripts/validate-specs.sh` (must exit `0`).
2. **Phase 2 (Data & Pure Combat Engine):**
   * Define Zod-validated data for all 19 animals, 4 Villain Tiers, and Missions.
   * Implement pure TypeScript combat engine (turn order, damage formula, status effects, Boss Enrage, AI decision-making) with full Vitest coverage.
3. **Phase 3 (Core UI & Arena):**
   * Starter selection screen, Squad Builder (with Weight Limit), Shop/Unlock screen, and 2D Tactical Battle Arena with Framer Motion hit/status animations and Auto-Battle toggle.
4. **Phase 4 (Campaign, Missions & Polish):**
   * Tier 1–4 Campaign map, Mission tracker, sound/visual feedback toggles, save reset/export option, and verification (`vitest`, `tsc --noEmit`, `npm run build`).