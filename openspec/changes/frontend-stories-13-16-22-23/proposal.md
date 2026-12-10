# Proposal

## Why

Stories #13–16 add visual and audio feedback around revealed votes, while #22–23 require the room experience to remain usable on phones and accessible to participants with different needs. Capturing these frontend capabilities together gives the remaining implementable work a clear plan without pretending that backend-dependent stories are complete.

## What Changes

- Add themed, accessible images for revealed vote values.
- Add the requested reveal sounds and skippable pirate-ship reveal animation, with sound and motion controls required by accessibility.
- Make the currently supported room screens responsive. Story #22 remains blocked on its full-session AC06 until the summary in #20 exists.
- Improve keyboard, screen-reader, contrast, focus, and reduced-motion support across room screens.
- Keep shared-state features that need new backend capabilities out of scope and blocked rather than simulating cross-participant behavior in production.

## Capabilities

### New Capabilities

- `revealed-vote-experience`: Themed imagery and local audio/animation feedback when votes are revealed.
- `responsive-room-layout`: Room screens adapt to phone, tablet, and desktop sizes.
- `room-accessibility`: Room sessions remain operable and understandable with keyboard and assistive technology, with appropriate contrast and motion/sound controls.

### Modified Capabilities

None.

## Impact

- Frontend templates and styles in `src/App.vue`, with reusable presentation logic or assets in `src/` as appropriate.
- Focused tests in `tests/`; browser checks for multiple participants, responsive layouts, keyboard use, and assistive technology.
- No production backend, protocol, dependency, or GitHub Pages hosting changes are in scope.
- Stories #17–21 remain blocked or dependent on shared backend state: reactions (#17), synchronized timer (#18), last-item marker (#19), finale/session summary (#20), and history based on a completed shared session (#21). A browser-local mock cannot provide the cross-device shared behavior those acceptance criteria require. Story #22's responsive work can proceed for existing screens, but its full-session AC06 is blocked on #20.

## Source Stories

- [#13 Show themed images for vote values](https://github.com/AI-Assisted-Coding-Training/ai-assisted-training-gdansk-PromptPirates/issues/13)
- [#14 Play sound for highest vote value](https://github.com/AI-Assisted-Coding-Training/ai-assisted-training-gdansk-PromptPirates/issues/14)
- [#15 Play sound when votes strongly differ](https://github.com/AI-Assisted-Coding-Training/ai-assisted-training-gdansk-PromptPirates/issues/15)
- [#16 Play skippable pirate-ship reveal animation](https://github.com/AI-Assisted-Coding-Training/ai-assisted-training-gdansk-PromptPirates/issues/16)
- [#22 Make room screens work on mobile](https://github.com/AI-Assisted-Coding-Training/ai-assisted-training-gdansk-PromptPirates/issues/22)
- [#23 Meet WCAG 2.1 AA accessibility standard](https://github.com/AI-Assisted-Coding-Training/ai-assisted-training-gdansk-PromptPirates/issues/23)
