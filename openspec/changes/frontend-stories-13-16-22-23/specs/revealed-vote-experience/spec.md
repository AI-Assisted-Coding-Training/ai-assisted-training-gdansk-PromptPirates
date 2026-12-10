# Spec Delta

## Purpose

Makes revealed Planning Poker votes clearer and more engaging through themed imagery and optional local audio and animation feedback, without changing voting or room behavior.

## ADDED Requirements

### Requirement: Revealed card values have themed images
When votes are revealed, each supported card value MUST appear with its mapped themed image. The image MUST supplement, not replace or obscure, the card value.

#### Scenario: Revealed values show their mapped images
- **WHEN** the room reveals votes containing supported card values
- **THEN** each value is shown with its mapped image and remains readable

#### Scenario: An image is unavailable
- **WHEN** a mapped image cannot be loaded
- **THEN** the revealed card value remains visible and understandable

### Requirement: Image intensity reflects estimate size
Themed images MUST communicate the relative scale of numeric estimates, including a rowing boat for the lowest estimates and a ship firing cannons for high estimates.

#### Scenario: Lowest estimate is revealed
- **WHEN** the lowest numeric card is revealed
- **THEN** its image depicts a rowing boat

#### Scenario: High estimate is revealed
- **WHEN** a high numeric card is revealed
- **THEN** its image depicts a ship firing cannons

### Requirement: Vote images have text descriptions
Every vote image MUST have a text description suitable for assistive technology.

#### Scenario: A revealed image is read by assistive technology
- **WHEN** assistive technology encounters a revealed vote image
- **THEN** it receives a description of the image without losing the vote value

### Requirement: Highest-card reveal sound
When sound is enabled, a reveal containing the highest Fibonacci card (89) MUST play its sound effect once per reveal, without delaying access to the results.

#### Scenario: Highest card is present
- **WHEN** revealed votes contain one or more 89 cards
- **THEN** the highest-card sound plays once for that participant and the results are not delayed

#### Scenario: Highest card is absent
- **WHEN** revealed votes do not contain an 89 card
- **THEN** the highest-card sound does not play

### Requirement: Outlier reveal sound
When sound is enabled, the app MUST play the outlier sound once per reveal only when at least three numeric votes exist, exactly one numeric vote is at least two deck positions from every other numeric vote, and all remaining numeric votes are within one deck position of one another. Special cards MUST NOT count toward this comparison.

#### Scenario: One numeric vote is far from a close group
- **WHEN** at least three numeric votes are revealed and exactly one is at least two positions from every other numeric vote while the others are within one position of one another
- **THEN** the outlier sound plays once for that participant

#### Scenario: Votes do not meet the outlier rule
- **WHEN** fewer than three numeric votes exist, no unique far vote exists, or the remaining votes are not within one position of one another
- **THEN** the outlier sound does not play

#### Scenario: Special cards are present
- **WHEN** revealed votes include question-mark or coffee-break cards
- **THEN** those cards are excluded from the numeric outlier comparison

### Requirement: Participants can mute reveal sounds locally
Each participant MUST be able to turn reveal sound effects off for their own experience without changing other participants' sound settings or preventing the reveal.

#### Scenario: A participant mutes sounds
- **WHEN** a participant has turned reveal sounds off before a qualifying reveal
- **THEN** no reveal sound plays for that participant and room results remain available

#### Scenario: A participant leaves sounds enabled
- **WHEN** a participant has reveal sounds enabled before a qualifying reveal
- **THEN** the applicable reveal sound can play for that participant

### Requirement: Reveal animation presents results after completion
When the host reveals votes, each participant MUST see the pirate-ship reveal animation locally. Vote values MUST remain unavailable to that participant until the animation completes, is skipped, or is bypassed for reduced motion.

#### Scenario: Reveal animation completes
- **WHEN** a reveal animation completes for a participant
- **THEN** the revealed vote values become available to that participant

### Requirement: Reveal animation can be skipped locally
Each participant MUST be able to skip the reveal animation without affecting other participants, and skipping MUST make the results available immediately.

#### Scenario: Participant skips the reveal animation
- **WHEN** a participant activates the skip control during the animation
- **THEN** that participant sees the results immediately and other participants' animations continue unchanged

### Requirement: Reveal animation respects reduced motion
The reveal animation MUST be bypassed for participants whose system or browser preference requests reduced motion.

#### Scenario: Reduced motion is requested
- **WHEN** a participant's system or browser indicates reduced motion
- **THEN** the animation is bypassed and the revealed vote values are available without waiting
