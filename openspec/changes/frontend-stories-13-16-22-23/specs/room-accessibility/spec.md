# Spec Delta

## Purpose

Ensures participants can understand and operate the Planning Poker room experience with keyboard and assistive technology, while accommodating contrast, sound, and motion preferences.

## ADDED Requirements

### Requirement: Room sessions are operable by keyboard
Participants MUST be able to complete the supported room flow using only a keyboard.

#### Scenario: Participant uses only a keyboard
- **WHEN** a participant navigates the supported room flow without a pointer
- **THEN** they can reach and operate every required control and complete the flow

### Requirement: Keyboard focus is visible
Every keyboard-operable control MUST have a clearly visible focus indicator while focused.

#### Scenario: Participant navigates between controls
- **WHEN** keyboard focus moves to an interactive control
- **THEN** the focused control is visually identifiable

### Requirement: Room changes are announced without exposing private votes
Assistive technology MUST announce relevant vote, reveal, and clear changes without moving focus. Before reveal, announcements MUST NOT expose vote values.

#### Scenario: Participant casts a private vote
- **WHEN** a vote is cast before the reveal
- **THEN** assistive technology announces the participation change without announcing the private value

#### Scenario: Votes are revealed or cleared
- **WHEN** votes are revealed or cleared
- **THEN** assistive technology announces the room change without unexpectedly moving focus

### Requirement: Errors are announced
Errors shown in the room MUST be announced to assistive technology when they appear.

#### Scenario: A room action fails
- **WHEN** an error message appears after a room action
- **THEN** assistive technology announces the message

### Requirement: Text and controls meet contrast requirements
Text and interactive controls MUST meet WCAG 2.1 AA contrast requirements against their backgrounds.

#### Scenario: Participant reads room content
- **WHEN** text or an interactive control is displayed
- **THEN** it has sufficient contrast against its background to meet WCAG 2.1 AA

### Requirement: Information is not conveyed by colour alone
The room MUST provide a non-colour cue for every meaningful state or distinction conveyed by colour.

#### Scenario: Participant views a colour-coded state
- **WHEN** a room state is communicated using colour
- **THEN** the same information is available through text, shape, pattern, or another non-colour cue

### Requirement: Cards and images have text descriptions
Every card and meaningful picture MUST have a text description that communicates its relevant value or meaning.

#### Scenario: Participant encounters a card or picture with assistive technology
- **WHEN** assistive technology reads a card or meaningful picture
- **THEN** it receives a text description of the card value or image meaning

### Requirement: Reveal sounds can be turned off accessibly
Participants MUST be able to turn off sound effects using an accessible control whose state is available to assistive technology.

#### Scenario: Participant turns sound off
- **WHEN** a participant disables sound effects
- **THEN** the control exposes its disabled state and no reveal sound plays for that participant

### Requirement: Animations can be skipped or stopped
Participants MUST have an accessible way to skip or stop an active reveal animation without losing access to room controls or results.

#### Scenario: Participant stops an animation
- **WHEN** a participant activates the animation skip control
- **THEN** the animation stops for that participant and the revealed results become available

### Requirement: Animations respect reduced-motion preferences
Room animations MUST respect the participant's system or browser reduced-motion preference.

#### Scenario: Participant requests reduced motion
- **WHEN** reduced motion is enabled for a participant
- **THEN** room animations are bypassed or reduced so they do not impose motion
