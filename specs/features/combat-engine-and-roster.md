# Combat and roster
## Status
Implemented
## Goal
Build a squad and resolve tactical battles with the [specified signatures](../../wild_fight_game_project_spec.md).
## Out of Scope
Cloud saves, multiplayer and real money.

## Formal Requirements

- REQ-001 WHEN starting an empty save THE SYSTEM SHALL offer Wild Boar, Warthog and Hyena and grant exactly one free starter.
- REQ-002 WHEN editing a squad THE SYSTEM SHALL allow one to three distinct owned animals within capacity using tier plus one as weight.
- REQ-003 WHEN a battle begins THE SYSTEM SHALL initialize independent combatants in descending speed order and skip defeated fighters.
- REQ-004 WHEN choosing an action THE SYSTEM SHALL charge one energy on basic attack, spend one on signature or guard for 40% reduction until next turn.
- REQ-005 WHEN resolving a signature THE SYSTEM SHALL apply its roster-specific damage, piercing, critical, area, passive, shield or team modifier from section 3 of the project spec.
- REQ-006 WHEN resolving effects THE SYSTEM SHALL tick stacking Bleed and Venom, weaken armor with Venom or Armor Break, expire buffs and skip actions under Stun or Constriction.
- REQ-007 WHEN a combatant acts THE SYSTEM SHALL show HP, energy, effects, turn and action feedback and support manual targeting and automated turns.
- REQ-008 WHEN a villain acts THE SYSTEM SHALL focus lowest HP in tier one, prioritize buffs and venom in two, area and control in three and enrage bosses below 40% with a warning and faster signatures.

- REQ-015 WHEN a fighter attacks THE SYSTEM SHALL stage its approach, contact, recoil and recovery, including visible reactions on every damaged unit. Show the actual HP loss at impact and a distinct skill or defensive effect.
- REQ-016 WHILE an action is playing THE SYSTEM SHALL resolve the command exactly once, block repeated input, and defer AI and the result screen until recovery. Cancel pending work on leaving.
- REQ-017 WHEN motion is disabled THE SYSTEM SHALL preserve turn order and feedback without movement or animation delays.

## Error and Empty States

Reject invalid commands without spending resources. Offer starter selection on a blank save and explain invalid saves. Disable unavailable actions and explain unlock conditions.

Fallen fighters cannot act or be selected. Each duplicate rival has its own target. Leaving before contact cancels the pending action.

## Acceptance Criteria

- REQ-001 Given an empty roster, When Hyena is chosen, Then only Hyena is owned and deployed at zero cost.
- REQ-002 Given capacity four, When a second starter and then a third are added, Then the second fits and the third is rejected.
- REQ-003 Given two identical enemies, When one falls, Then the survivor keeps its own HP and turn.
- REQ-004 Given an empty gauge, When a basic then signature resolve, Then the gauge returns to zero.
- REQ-005 Given a bleeding target, When Ngandong pounces, Then the strike always crits.
- REQ-006 Given a constricted fighter, When its turn arrives, Then it loses a fraction of max HP and skips the action.
- REQ-007 Given a running auto battle, When auto is disabled, Then the next playable turn waits for input.
- REQ-008 Given a boss at exactly 40% HP, When one more damage lands, Then enrage activates once.
- REQ-015 Given two opposing squads, When a basic attack, skill or guard is chosen, Then the actor performs the move, affected units show updated HP or protection and survivors return to formation.
- REQ-016 Given a command in flight, When another command or an AI timer would run, Then the first action resolves once before advancing. Given a pending strike, When the player leaves, Then it cannot land in a later encounter.
- REQ-017 Given reduced motion, When an attack resolves, Then HP updates without waiting for a lunge.
