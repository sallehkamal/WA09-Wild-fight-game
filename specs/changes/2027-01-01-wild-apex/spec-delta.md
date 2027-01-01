# Local campaign

## Formal Requirements

- REQ-001 WHEN starting an empty save THE SYSTEM SHALL offer Wild Boar, Warthog and Hyena and grant exactly one free starter.
- REQ-002 WHEN editing a squad THE SYSTEM SHALL allow one to three distinct owned animals within capacity using tier plus one as weight.
- REQ-003 WHEN a battle begins THE SYSTEM SHALL initialize independent combatants in descending speed order and skip defeated fighters.
- REQ-004 WHEN choosing an action THE SYSTEM SHALL charge one energy on basic attack, spend one on signature or guard for 40% reduction until next turn.
- REQ-005 WHEN resolving a signature THE SYSTEM SHALL apply its roster-specific damage, piercing, critical, area, passive, shield or team modifier from section 3 of the project spec.
- REQ-006 WHEN resolving effects THE SYSTEM SHALL tick stacking Bleed and Venom, weaken armor with Venom or Armor Break, expire buffs and skip actions under Stun or Constriction.
- REQ-007 WHEN a combatant acts THE SYSTEM SHALL show HP, energy, effects, turn and action feedback and support manual targeting and automated turns.
- REQ-008 WHEN a villain acts THE SYSTEM SHALL focus lowest HP in tier one, prioritize buffs and venom in two, area and control in three and enrage bosses below 40% with a warning and faster signatures.
- REQ-009 WHEN selecting encounters THE SYSTEM SHALL offer the 18 encounters in section 4.3 in sequence across four biomes with cleared stages replayable.
- REQ-010 WHEN clearing tiers THE SYSTEM SHALL raise capacity from four to six, nine, eleven and twelve after successive completed tiers.
- REQ-011 WHEN settling battles THE SYSTEM SHALL grant 40 tokens per tier on victory and 8 on defeat exactly once per result.
- REQ-012 WHEN buying animals THE SYSTEM SHALL require unowned stock and sufficient tokens plus the matching boss clear for tier four.
- REQ-013 WHEN settling mission progress THE SYSTEM SHALL credit one-time bonuses for three reptile wins, a flawless Rhino victory and ten Bleed or Venom stacks.
- REQ-014 WHEN saving progress THE SYSTEM SHALL validate local roster, tokens, formation, clears, bounties, sound and motion options and offer JSON export and confirmed reset.

## Error and Empty States

Reject invalid commands without spending resources. Offer starter selection on a blank save and explain invalid saves. Disable unavailable actions and explain unlock conditions.

## Acceptance Criteria

- REQ-001 Given an empty roster, When Hyena is chosen, Then only Hyena is owned and deployed at zero cost.
- REQ-002 Given capacity four, When a second starter and then a third are added, Then the second fits and the third is rejected.
- REQ-003 Given two identical enemies, When one falls, Then the survivor keeps its own HP and turn.
- REQ-004 Given an empty gauge, When a basic then signature resolve, Then the gauge returns to zero.
- REQ-005 Given a bleeding target, When Ngandong pounces, Then the strike always crits.
- REQ-006 Given a constricted fighter, When its turn arrives, Then it loses a fraction of max HP and skips the action.
- REQ-007 Given a running auto battle, When auto is disabled, Then the next playable turn waits for input.
- REQ-008 Given a boss at exactly 40% HP, When one more damage lands, Then enrage activates once.
- REQ-009 Given a new player, When stage one is cleared, Then both stages one and two are available.
- REQ-010 Given all raiders defeated, When a raider is beaten again, Then capacity remains six.
- REQ-011 Given a tier two victory, When the result is viewed, Then 80 base tokens are credited.
- REQ-012 Given enough tokens but no boss clear, When Salty is requested, Then balance and ownership are unchanged.
- REQ-013 Given two reptile wins, When a reptile wins twice more, Then the bounty pays once.
- REQ-014 Given an existing squad, When the page reloads, Then the same squad returns and reset requires confirmation.
