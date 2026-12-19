# Accessibility Guide

Built-in controls follow WCAG-inspired mobile accessibility practices (not a formal accessibility certification):

- Descriptive `accessibilityLabel` and `accessibilityRole` (`button`, `radio`, `radiogroup`, `progressbar`, `alert`, `header`, `text`).
- Explicit `accessibilityState` (`checked`, `selected`, `disabled`, `busy`).
- Non-color-only state cues (symbols + text badges: `✓ Confirmed`, `● Suggested`, `! Invalid`).
- Minimum touch target defaults (`44dp` primary controls, `36dp` compact secondary actions).
- Dynamic font scaling respected (no fixed text heights).
- `accessibilityLiveRegion="polite"` on error alerts; partial transcript updates do not spam alert announcements.
- Logical keyboard navigation and manual text fallback for every workflow.

**Device verification status:** Android TalkBack and iOS VoiceOver have **not** been tested on physical hardware yet (no device attached during Phase 3).
