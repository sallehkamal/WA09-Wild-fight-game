# Game data v1
## Status
Implemented
## Contract
- REQ-001 to REQ-008. WHEN loading animals.json THE SYSTEM SHALL validate 19 distinct identifiers, names, tier 1–4, role, signature, description, positive HP, attack, defense and speed. Weight is tier + 1. A turn takes an action, target unit index and a roll in [0,1). Ties preserve deployment order. Damage rounds to nearest integer after armor and mitigation with minimum 1.
- REQ-009 to REQ-013. WHEN loading villains.json and missions.json THE SYSTEM SHALL check ordered tier, encounter name, one to three known enemies, stat scale and three distinct mission identifiers with goals and rewards.
- REQ-014. WHEN restoring wild-apex-v1 THE SYSTEM SHALL validate owned and squad ID lists, integer tokens, sequential clear count, bounded mission counters and boolean preferences. Only local cosmetic and progression state is durable.
## Acceptance Criteria
Given duplicate species IDs or an unknown enemy, When the catalog parses, Then validation fails. Given an overweight save, When restored, Then it is rejected.
