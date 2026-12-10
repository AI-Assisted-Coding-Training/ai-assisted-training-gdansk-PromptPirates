# Design

## Context

The room is a Vue single-page frontend. `useRoom` consumes complete WebSocket state snapshots, and `App.vue` renders the room, voting, and results screens. Voting card values are defined in `fibonacciDeck.js`; the site is built as static files for GitHub Pages. The live backend does not provide the shared state required by Stories #17–19.

## Goals / Non-Goals

**Goals:**

- Add reveal presentation without changing the existing vote protocol or privacy boundary.
- Keep media local to the Vite build and avoid new runtime dependencies.
- Improve responsive behavior and accessibility in the existing Vue screens.
- Keep story acceptance and verification honest when a dependency is unavailable.

**Non-Goals:**

- Add or deploy a production mock backend.
- Change the live backend or invent unsupported WebSocket messages.
- Claim Stories #17–21, or Story #22's summary journey, complete without their required shared session state.

## Decisions

### Derive presentation from existing room state

Use the existing transition from unrevealed to revealed state to trigger local images, audio, and animation. Keep these effects out of `useRoom`'s server state and do not send new messages. This preserves the documented protocol and ensures each participant can skip or mute effects independently.

**Alternative considered:** Add client-only flags to the room protocol or infer a shared animation state. Rejected because the server does not support these fields and the effects are intentionally local.

### Keep card media in a local registry

Map supported card values to bundled image and audio assets in one frontend-owned location, using the existing card definitions as the source of valid values. Keep vote text visible independently of images and use text alternatives for meaningful images. This avoids external asset/CDN dependencies and keeps builds compatible with GitHub Pages subpaths.

**Alternative considered:** Load media from a remote service. Rejected because it adds network, availability, and deployment dependencies without improving the required behavior.

### Calculate reveal sounds from disclosed votes

Evaluate the 89-card and outlier rules locally only after the backend has revealed votes. Use Fibonacci deck positions for numeric comparisons and exclude special cards. Keep sound settings local to the participant; audio failure or browser playback restrictions must never delay the reveal or hide results.

**Alternative considered:** Ask the backend to calculate or broadcast sound triggers. Rejected because the existing revealed snapshot contains enough data and this would require an unnecessary protocol change.

### Gate results during the local reveal animation

On each participant's transition to revealed state, start a two-second local animation and keep vote values unavailable in the rendered and accessibility trees until it completes or is skipped. Bypass it for reduced-motion preferences. Keep navigation, host controls, and the skip control usable throughout.

**Alternative considered:** Hide the entire room behind a blocking overlay. Rejected because it would prevent access to controls and could make the animation a barrier.

### Extend existing CSS and accessible markup

Build on `App.vue`'s current responsive breakpoints, native buttons, focus-visible styling, and semantic room sections. Audit every room screen for keyboard access, focus, contrast, non-colour cues, text alternatives, and announcements; refine the existing layout for narrow screens rather than introducing a separate mobile experience.

**Alternative considered:** Add a UI framework or a separate mobile application. Rejected because the existing Vue/Vite stack and static deployment are sufficient.

### Keep backend-dependent behavior blocked

Stories #17–19 require room-wide state that the current API cannot carry. A browser-local mock can help test frontend logic but cannot synchronize separate devices in production; adding a production mock server would violate the static-frontend architecture. Keep #17–21 blocked or dependent on backend delivery. Responsive work can cover current screens, but Story #22 AC06 remains blocked until the session summary exists.

## Risks / Trade-offs

- **Risk:** Browser autoplay restrictions prevent an effect from playing. → **Mitigation:** Keep the reveal independent of audio, rely on user interaction in the room to enable playback, and verify in a modern browser.
- **Risk:** Images or animation consume space on small screens. → **Mitigation:** Test at phone widths and preserve room controls and vote values as the priority.
- **Risk:** Live-region updates expose a private vote or create noisy announcements. → **Mitigation:** Announce participation before reveal without values; announce values only after the reveal animation allows results.
- **Risk:** The full mobile journey cannot reach a summary while Story #20 is blocked. → **Mitigation:** Complete responsive behavior for existing screens and leave AC06 explicitly blocked rather than claim end-to-end completion.
- **Risk:** Accessibility checks pass automated scanning but miss real assistive-technology issues. → **Mitigation:** Include keyboard-only and screen-reader checks in acceptance validation.
