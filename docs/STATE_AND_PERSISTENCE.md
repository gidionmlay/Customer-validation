# State & Persistence Architecture — My Steward Financial Discovery Survey

## 1. Zustand State Architecture

Implemented in [surveyStore.ts](file:///home/gidion/Desktop/Customer%20%20validation/src/stores/surveyStore.ts). State is organized into clear concerns:

- **Session & Version Metadata:** `surveyId`, `surveyVersion`, `responseId` (`crypto.randomUUID()`), `startedAt`, `lastUpdatedAt`, `completedAt`.
- **Participant Context & Consent:** `language` (`'en' | 'sw'`), `preferredName`, `consent.researchConsent`, `consent.consentedAt`, `followUpConsent`, `followUpConsentedAt`.
- **Canonical Answers:** `surveyAnswers` (`Record<string, QuestionAnswer>`), storing only language-independent option IDs and plain-text values.
- **Navigation State:** `onboardingStep`, `onboardingComplete`, `currentSurveyStepId`, `currentSectionId`, `currentQuestionId`, `navigationHistory`, `skippedQuestionIds`.
- **Completion & Review State:** `surveyComplete`, `isReviewingCompleted` (transient UI state).
- **Persistence & Recovery Metadata:** `persistenceStatus` (`'hydrating' | 'ready' | 'saved' | 'corrupted'`), `resumePromptOpen` (transient UI), `restoredAnnouncement` (transient UI), `invalidatedQuestionIds` (diagnostic UI).

### Explicit Session Phase (`SurveySessionPhase`)

Derived via `deriveSessionPhase` in [persistence.ts](file:///home/gidion/Desktop/Customer%20%20validation/src/utils/persistence.ts) without duplicating stored booleans:

- `idle` — Initial Welcome screen with no prior progress.
- `onboarding` — Active onboarding steps prior to survey start.
- `in_progress` — Active survey questions/transitions.
- `completed` — All required visible questions validated and completed.
- `invalid_session` — Persisted session failed JSON or schema/version validation.

## 2. Derived State Principle

Values that can be deterministically computed from `surveyDefinition` and `surveyAnswers` are **never** duplicated in storage:

- Visible questions (`getVisibleQuestions`)
- Eligible sections (`getEligibleSectionIds`)
- Linear step sequence (`getSurveySteps`)
- Progress percentage (`calculateSurveyProgress`)
- Single-option derived priority (`getDerivedAnswers` marks `needs_primary_priority` with `derived: true` when `needs_desired_improvements` has 1 non-exclusive choice)

## 3. Session Persistence Model & Versioning

Implemented in [persistence.ts](file:///home/gidion/Desktop/Customer%20%20validation/src/utils/persistence.ts):

- **Storage Mechanism:** `window.sessionStorage` under key `my_steward_survey_session_v1`. Clears automatically when the browser tab/session closes; `localStorage` is intentionally avoided so sensitive financial reflections do not linger indefinitely on shared devices.
- **Envelope Schema (`PERSISTENCE_VERSION = 1`):**
  ```json
  {
    "persistenceVersion": 1,
    "surveyVersion": "2.0.0",
    "state": { ... }
  }
  ```
- **Excluded Transient State:** Validation error strings, open disclosure/modal flags, animation states, and dev debug toggles are never written to storage.

## 4. Answer Normalization & Hydration Pipeline

1. **Before State Write ([answerNormalization.ts](file:///home/gidion/Desktop/Customer%20%20validation/src/utils/answerNormalization.ts)):**
   - Verifies question existence and answer `type` match.
   - Verifies all option IDs exist on the question (or source question for `dynamic-choice`).
   - Enforces mutually exclusive option rules on `multiple-choice`.
   - Normalizes line endings, strips null bytes, preserves Unicode and intentional multiline breaks, and trims surrounding whitespace when committing an answer or serializing payloads.
2. **Safe Hydration (`loadPersistedSession`):**
   - Safely parses JSON -> checks `persistenceVersion` and `surveyVersion` -> strips unknown legacy `questionId` entries -> validates full state with Zod (`persistedEnvelopeSchema`) -> runs `reconcileSurveyState` -> restores nearest valid step.
   - If JSON, version, or schema validation fails, transitions to `persistenceStatus = 'corrupted'` (`invalid_session`) and renders a calm recovery screen (`"Couldn’t restore your previous progress. You can start again safely."`).

## 5. Conditional, Dynamic & Navigation Reconciliation

`reconcileSurveyState` in [surveyEngine.ts](file:///home/gidion/Desktop/Customer%20%20validation/src/utils/surveyEngine.ts) runs to a fixed point on every answer update, hydration, and completion:

- **Hidden Conditional Answers:** Any stored answer whose question condition becomes `false` (e.g., `followup_contact` and `followup_contact_consent` when `followup_interest` changes to `'no'`, or `experience_primary_challenge_severity` when `experience_primary_challenge` changes to `'no_major_challenge'`) is **removed** from `surveyAnswers` and recorded in `invalidatedQuestionIds`.
- **Dynamic Options:** If a selected option in `needs_primary_priority` is deselected in `needs_desired_improvements`, `needs_primary_priority` is cleared immediately. If only 1 option remains, `needs_primary_priority` is hidden and auto-derived.
- **Navigation & Browser History:** Prunes invalidated step IDs from `navigationHistory` and repairs orphaned `currentSurveyStepId`. [useSurveyBrowserHistory.ts](file:///home/gidion/Desktop/Customer%20%20validation/src/hooks/useSurveyBrowserHistory.ts) synchronizes steps with `history.pushState` / `popstate` using opaque `history.state` tokens while keeping the URL completely free of query/hash parameters or participant answers.
- **Edit-After-Completion:** Clicking `"Review answers"` (or Browser Back from completion) allows reviewing answers; modifying any answer resets `surveyComplete = false` and `completedAt = null` so completion must be re-validated.

## 6. Resume & Start-Again UX

Managed by [SessionGuard.tsx](file:///home/gidion/Desktop/Customer%20%20validation/src/features/survey/SessionGuard.tsx):

- When incomplete progress is hydrated, an accessible modal (`role="dialog"`, `aria-modal="true"`, focus-trapped, Escape-dismissible) greets the participant (`"Welcome back, {{name}}."` or `"Welcome back."`) with `Continue` and `Start again`.
- Selecting `Start again` when substantial progress exists asks for lightweight confirmation (`"Keep my progress"` / `"Start again"`) before wiping `sessionStorage` and generating a fresh `responseId`.

## 7. Separated Payload Builders & Privacy Limitations

- `buildResearchPayload` outputs only reconciled, eligible research answers plus `responseId` — never `preferredName` or contact details.
- `buildContactPayload` outputs `{ responseId, contactConsent, consentedAt, contact }` only when `followup_interest` is eligible, explicit `followup_contact_consent` is `true`, and `isValidContactValue` passes.
- **Security Notice & Limitations:** `sessionStorage` is plain-text browser storage accessible to same-origin scripts and is **not** encrypted storage. Multi-tab usage within a copied session tab prefers last-write-wins via `storage` event listeners.
