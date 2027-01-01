# Campaign, economy and missions
## Status
Implemented
## Goal
Progress through four villain tiers and recruit the full roster.
## Out of Scope
Cloud saves, multiplayer and real money.

## Formal Requirements

- REQ-009 WHEN selecting encounters THE SYSTEM SHALL offer the 18 encounters in section 4.3 in sequence across four biomes with cleared stages replayable.
- REQ-010 WHEN clearing tiers THE SYSTEM SHALL raise capacity from four to six, nine, eleven and twelve after successive completed tiers.
- REQ-011 WHEN settling battles THE SYSTEM SHALL grant 40 tokens per tier on victory and 8 on defeat exactly once per result.
- REQ-012 WHEN buying animals THE SYSTEM SHALL require unowned stock and sufficient tokens plus the matching boss clear for tier four.
- REQ-013 WHEN settling mission progress THE SYSTEM SHALL credit one-time bonuses for three reptile wins, a flawless Rhino victory and ten Bleed or Venom stacks.
- REQ-014 WHEN saving progress THE SYSTEM SHALL validate local roster, tokens, formation, clears, bounties, sound and motion options and offer JSON export and confirmed reset.

## Error and Empty States

Reject invalid commands without spending resources. Offer starter selection on a blank save and explain invalid saves. Disable unavailable actions and explain unlock conditions.

## Acceptance Criteria

- REQ-009 Given a new player, When stage one is cleared, Then both stages one and two are available.
- REQ-010 Given all raiders defeated, When a raider is beaten again, Then capacity remains six.
- REQ-011 Given a tier two victory, When the result is viewed, Then 80 base tokens are credited.
- REQ-012 Given enough tokens but no boss clear, When Salty is requested, Then balance and ownership are unchanged.
- REQ-013 Given two reptile wins, When a reptile wins twice more, Then the bounty pays once.
- REQ-014 Given an existing squad, When the page reloads, Then the same squad returns and reset requires confirmation.
