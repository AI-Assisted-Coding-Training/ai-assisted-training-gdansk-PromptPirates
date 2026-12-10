# Tasks

## 1. Themed vote imagery — Story #13

- [x] 1.1 Add a local media map covering every voting card and lightweight themed images; verify a focused test confirms every `VOTING_CARDS` value maps to an image and the lowest/highest numeric cards use the required rowing-boat/cannon-ship imagery.
- [x] 1.2 Render each mapped image alongside its revealed vote without replacing or obscuring the value; verify revealed-card tests cover all values and an unavailable image leaves the value visible.
- [x] 1.3 Add meaningful text descriptions to the images and cards; verify accessibility checks expose the description and value to assistive technology.

## 2. Reveal sounds — Stories #14–15 and #23

- [x] 2.1 Implement testable local rules for the 89-card sound and numeric outlier sound using Fibonacci deck positions; verify tests cover missing/multiple 89s, fewer than three numeric votes, special-card exclusion, a unique outlier, and non-qualifying clusters.
- [x] 2.2 Play each qualifying sound once per reveal and add an accessible participant-local sound control; verify tests confirm muted participants hear no sound, playback restrictions do not delay results, and one participant's setting does not affect another.

## 3. Skippable reveal animation — Story #16 and #23

- [x] 3.1 Add a two-second local reveal animation triggered by the revealed-state transition; verify tests confirm results stay unavailable to visual and assistive-technology users until completion and the animation does not block navigation or host controls.
- [x] 3.2 Add an accessible skip control and reduced-motion bypass; verify tests confirm skipping reveals results immediately for only that participant and reduced-motion users do not wait for animation.

## 4. Responsive room screens — Story #22

- [ ] 4.1 Adapt the current room, voting, and results layouts for phone, tablet, and desktop sizes; verify browser checks at phone widths show no horizontal scrolling and keep roster, votes, media, and host controls usable.
- [ ] 4.2 Make voting cards comfortable to select by touch and preserve readable participant identities and results; verify on a real phone as well as browser viewport checks.

## 5. Accessibility across current screens — Story #23

- [ ] 5.1 Ensure the supported room flow and all controls work by keyboard with visible focus and accessible names; verify a keyboard-only session can complete the current flow.
- [ ] 5.2 Announce vote participation, reveal/reset changes, and errors without moving focus or exposing private vote values; verify with focused tests and a screen reader.
- [ ] 5.3 Check contrast, non-colour cues, card descriptions, and accessible sound/animation controls; verify every current room screen with an automated accessibility scan and manual review.

## 6. Cross-feature verification

- [x] 6.1 Run `npm test` and `npm run build`; verify both pass with all new focused tests included.
- [ ] 6.2 Verify reveal behavior in separate browser tabs against the live backend, including sound/skip preferences and private votes; record any checks that cannot be performed.
- [ ] 6.3 Recheck the supported session flow on a real phone and with keyboard and screen-reader use; verify the current screens meet their acceptance criteria.

## Blocked scope

- **BLOCKED — Story #17:** Reactions require shared backend messages and room state; a browser-local mock cannot synchronize participants.
- **BLOCKED — Story #18:** A synchronized timer requires the host setting and countdown start to be shared through backend state.
- **BLOCKED — Story #19:** The last-item marker requires a backend action and shared state.
- **BLOCKED — Story #20:** The finale and shared summary depend on the last-item marker and the agreed-value/session record; the live backend does not provide the required contract extensions.
- **BLOCKED — Story #21:** Persistent local history depends on a completed session record and summary, which are unavailable while Story #20 is blocked.
- **BLOCKED — Story #22 AC06:** The full phone journey through the session summary cannot be verified until Story #20 is available. Responsive work for current screens can proceed, but Story #22 cannot be marked complete.

No production mock server or unsupported client-side imitation of shared backend behavior is included.
