# Battle presentation
## Formal Requirements
- REQ-015 WHEN a fighter attacks THE SYSTEM SHALL stage its approach, contact, recoil and recovery, including visible reactions on every damaged unit. Show the actual HP loss at impact and a distinct skill or defensive effect.
- REQ-016 WHILE an action is playing THE SYSTEM SHALL resolve the command exactly once, block repeated input, and defer AI and the result screen until recovery. Cancel pending work on leaving.
- REQ-017 WHEN motion is disabled THE SYSTEM SHALL preserve turn order and feedback without movement or animation delays.
## Error and Empty States
Fallen fighters cannot act or be selected. Each duplicate rival has its own target. Leaving before contact cancels the pending action.
## Acceptance Criteria
- REQ-015 Given two opposing squads, When a basic attack, skill or guard is chosen, Then the actor performs the move, affected units show updated HP or protection and survivors return to formation.
- REQ-016 Given a command in flight, When another command or an AI timer would run, Then the first action resolves once before advancing. Given a pending strike, When the player leaves, Then it cannot land in a later encounter.
- REQ-017 Given reduced motion, When an attack resolves, Then HP updates without waiting for a lunge.
