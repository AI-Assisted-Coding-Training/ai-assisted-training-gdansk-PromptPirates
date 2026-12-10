# Spec Delta

## Purpose

Keeps the shared-room experience usable across phone, tablet, and desktop screen sizes, including the room controls, roster, votes, and session summary when that summary is available.

## ADDED Requirements

### Requirement: Room screens fit narrow viewports
Every available room screen MUST fit a phone-sized viewport without requiring horizontal scrolling.

#### Scenario: Participant opens a room on a phone
- **WHEN** a participant views any available room screen at a phone-sized viewport
- **THEN** the screen fits the viewport without sideways scrolling

### Requirement: Voting cards are touch-friendly
Voting cards MUST be large and separated enough to select comfortably by touch.

#### Scenario: Participant votes by touch
- **WHEN** a participant selects a voting card on a phone
- **THEN** the intended card can be selected comfortably without requiring precise tapping

### Requirement: Room information remains readable on small screens
The participant roster and revealed votes MUST remain readable at phone-sized widths.

#### Scenario: Roster and results appear on a phone
- **WHEN** the roster or revealed votes are shown at a phone-sized viewport
- **THEN** participant identities and vote values remain legible

### Requirement: Host controls remain reachable on small screens
Host controls MUST remain reachable and clearly identified on small screens.

#### Scenario: Host manages a room on a phone
- **WHEN** the current host views the room at a phone-sized viewport
- **THEN** each available host control is visible or readily reachable and clearly labelled

### Requirement: Media does not obscure room controls
Images and animations MUST NOT obscure vote values or push essential voting and host controls out of reach.

#### Scenario: Room media is shown on a small screen
- **WHEN** an image or animation is displayed at a small viewport
- **THEN** vote values and essential room controls remain visible and usable

### Requirement: A complete session is usable on a phone
When a session summary is available, a participant MUST be able to complete the session from joining through viewing its summary on a phone.

#### Scenario: Participant completes a session on a phone
- **WHEN** a participant completes a session on a phone and the session summary is supported
- **THEN** the participant can reach and read the summary without changing to a larger screen
