# Implementation Notes

> [!NOTE]
> **AI-assisted solution.** This exercise was built with the help of Claude Code as a coding assistant. I made all architectural decisions, reviewed every piece of code, and course-corrected throughout. For a full breakdown of the process and AI involvement per area, see [How I Used AI](./docs/ai-usage.md).

## Summary

As part of the [Homeaglow take-home exercise](./docs/Exercise.md), the goal was to build a "Set your hourly rate" screen for the cleaner onboarding flow. The exercise is designed to be a short (~1-2 hour) assessment focused on how I evaluate designs, turn them into functioning prototypes, structure code, and what questions I'd ask, not on pixel-perfect UI replication.

The screen allows new cleaner applicants to set their pay rate. Since Homeaglow is a national brand, some states have different policies, resulting in two alternative UIs for the new client rate section. The exercise asks to include thoughts on data fetching, error handling, and the continue flow.

## User Flows

```mermaid
flowchart TD
    A[App Start] --> B[Load Onboarding State]
    B -->|Loading| B1[Show Spinner]
    B -->|Error| B2[Full-Screen Error + Retry]
    B2 -->|Retry| B
    B -->|Success| C[Load Rate Config]

    C -->|Loading| C1[Show Spinner]
    C -->|Error| C2[Full-Screen Error + Retry]
    C2 -->|Retry| C
    C -->|Success| D[Render Rate Screen]

    D --> E[User Adjusts Rate]
    E -->|Each change, debounced| F[Fetch Jobs Estimate]
    F -->|Success| G[Update Estimate Display]
    F -->|Error| H[Keep Last Known Estimate]

    D --> I{Custom Client Rate?}
    I -->|customRateEnabled: false| J[Show Info Card]
    I -->|customRateEnabled: true| K[Show Toggle + Stepper]
    K --> L[User Toggles / Adjusts Rate]

    D --> M[User Taps Continue]
    M --> N[Show Saving State]
    N -->|Submit to BE| O{Submit Result}
    O -->|Success| P[Navigate to Next Step]
    O -->|Error| Q[Show Inline Error + Re-enable Button]
    Q --> M
```

## Architecture

The app is organized into three layers, each with a clear responsibility:

- **UI Layer**: React Native components that handle layout and user interaction. Components are either presentational (receive data via props) or container-like (fetch data through hooks and pass it down). No business logic lives here; components just render what they're told and call callbacks when the user acts.
- **Data Layer (Hooks)**: Custom hooks that own the data-fetching lifecycle (`loading → success | error`) and expose a consistent `{ data, isLoading, error, refetch }` interface. Each hook maps to a single API call, keeping them independently testable and composable. The component tree manages the loading waterfall naturally, rendering children only after its own data is ready.
- **Services**: Framework-agnostic modules that handle communication with external systems (API, analytics, error tracking). These are plain TypeScript with no React dependency, so they can be used anywhere and swapped for real implementations (e.g., Amplitude, Sentry) without touching the rest of the app.

This separation keeps the codebase easy to reason about: components don't know where data comes from, hooks don't know how data is displayed, and services don't know about React at all.

### Layers overview

```mermaid
graph TB
    subgraph UI["UI Layer"]
        App["App.tsx"]
        Onboarding["Onboarding"]
        StepHeader["StepHeader"]
        SetHourlyRate["SetHourlyRateScreen"]
        HourlyRateInfo["HourlyRateInfo"]
        HourlyRateStepper["HourlyRateStepper"]
        JobsEstimation["JobsEstimationInfo"]
        NewClientsRate["NewClientsRate"]
        ContinueButton["ContinueButton"]
        StepperControl["StepperControl"]
    end

    subgraph Hooks["Data Layer (Hooks)"]
        useOnboarding["useOnboarding"]
        useRateConfig["useRateConfig"]
        useJobsEstimate["useJobsEstimate"]
        UserContext["UserContext"]
    end

    subgraph Services["Services"]
        API["api.ts (mock)"]
        Analytics["analytics.ts"]
        ErrorTracking["errorTracking.ts"]
        Errors["errors.ts"]
    end

    subgraph DevTools["Dev Tools"]
        DevToolsConfig["devToolsConfig.ts"]
        DevToolsContext["DevToolsContext"]
        DevToolsPanel["DevToolsPanel"]
    end

    App --> Onboarding
    Onboarding --> StepHeader
    Onboarding --> SetHourlyRate
    SetHourlyRate --> HourlyRateInfo
    SetHourlyRate --> HourlyRateStepper
    SetHourlyRate --> JobsEstimation
    SetHourlyRate --> NewClientsRate
    SetHourlyRate --> ContinueButton
    HourlyRateStepper --> StepperControl
    NewClientsRate --> StepperControl

    SetHourlyRate --> useRateConfig
    SetHourlyRate --> useJobsEstimate
    Onboarding --> useOnboarding
    App --> UserContext

    useOnboarding --> API
    useRateConfig --> API
    useJobsEstimate --> API
    SetHourlyRate --> API

    useOnboarding --> ErrorTracking
    useRateConfig --> ErrorTracking
    useJobsEstimate --> ErrorTracking
    SetHourlyRate --> Analytics
    SetHourlyRate --> ErrorTracking
    Onboarding --> Analytics

    API --> DevToolsConfig
    Analytics --> DevToolsContext
    ErrorTracking --> DevToolsContext
```

### Components


| Component                 | Description                                                                                                                                                                                                         |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`Onboarding`**          | Shell component. Loads onboarding state, renders step navigation and the current step screen. Owns the back/next step callbacks.                                                                                    |
| **`StepHeader`**          | Presentational. Back arrow + "Step N of M" label + progress bar.                                                                                                                                                    |
| **`SetHourlyRateScreen`** | Main screen. Loads rate config, manages all rate-related local state, handles submit. Split into two sub-components: the outer fetches config, the inner (`SetHourlyRateContent`) renders when config is available. |
| **`HourlyRateInfo`**      | Static title and description copy.                                                                                                                                                                                  |
| **`HourlyRateStepper`**         | Large stepper (`StepperControl` in `lg` size) + recommended rate label.                                                                                                                                             |
| **`JobsEstimationInfo`**  | Displays "We estimate you'll get N jobs a week". Returns null if estimate isn't available yet.                                                                                                                      |
| **`NewClientsRate`**      | Discriminated union that renders either an info card or a toggle + stepper based on `customRateEnabled`.                                                                                                               |
| **`ContinueButton`**      | Yellow CTA with "Saving..." loading state.                                                                                                                                                                          |
| **`StepperControl`**      | Reusable stepper with `sm`/`lg` sizes, min/max clamping, step size. Used by both `HourlyRateStepper` and `NewClientsRate`.                                                                                                |
| **`FullScreenMessage`**   | Centered message with optional retry button. Used for error states in `Onboarding` and `SetHourlyRateScreen`.                                                                                                       |

### Hooks


| Hook                    | Trigger                        | Purpose                                                                         |
| ------------------------- | -------------------------------- | --------------------------------------------------------------------------------- |
| `useOnboarding(userId)` | Component mount                | Fetches step progress and which screen to render.                               |
| `useRateConfig()`       | Component mount                | Fetches rate bounds, defaults, and new client config.                           |
| `useJobsEstimate(rate)` | Rate changes (debounced 500ms) | Fetches estimated jobs per week. Caches results per rate value. Fails silently. |

### Services


| Service                | Description                                                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| **`api.ts`**           | Fully mocked API layer with simulated delays. Reads from`devToolsConfig` for delays, error codes, and data overrides.                |
| **`errors.ts`**        | `ApiError` class with typed error codes + `getErrorMessage()` mapper. Single source of truth for error code → user message mapping. |
| **`analytics.ts`**     | Thin mock analytics service.`identify()` once at startup, then `trackEvent()` auto-attaches user info and timestamp.                 |
| **`errorTracking.ts`** | Thin mock error tracking service.`setUser()` once at startup, then `trackError()` auto-attaches user info and timestamp.             |

## Data Fetching

Each data dependency has its own custom hook following the same `{ data, isLoading, error, refetch }` shape. The loading waterfall is managed by the component tree: each layer shows its own loading state and only renders children once data is available. No orchestration logic needed.

`useJobsEstimate` is the exception to the "fetch once on mount" pattern: it reacts to rate changes, is debounced at 500ms to avoid firing on every stepper tap, and caches results per rate value in a `useRef` Map.

The API layer is fully mocked with simulated delays. In production, I'd use React Query (TanStack Query) for caching, retries, deduplication, and stale-while-revalidate, but plain `fetch` + custom hooks keeps things simple and transparent for this exercise.

### Network waterfall

The current implementation has a sequential loading waterfall: `Onboarding state → Rate config → Jobs estimate`. Each layer waits for the previous one to complete before rendering and fetching its own data. This is a known trade-off for simplicity.

Possible solutions to reduce the waterfall:

- **Parallel fetching**: Fetch onboarding state and rate config simultaneously at the top level, passing both down when ready.
- **React Query**: Built-in parallel queries, deduplication, and prefetching.
- **Server-side aggregation**: A single endpoint that returns all data needed for the current step, using a BFF or GraphQL

## Error Handling

We don't validate on the client side. The backend is the source of truth and returns error codes that the frontend maps to user-facing messages. This keeps business rules (e.g., rate bounds, eligibility checks) centralized on the backend and avoids the risk of client/server validation getting out of sync.

### How it works in code

1. The API throws `ApiError` with a typed error code (e.g., `RATE_OUT_OF_BOUNDS`).
2. Components catch errors and pass them to `getErrorMessage(error)` from `src/services/errors.ts`.
3. `getErrorMessage` maps the code to a user-friendly message. Unknown errors fall back to `NETWORK_ERROR`.
4. Components never hardcode error messages; they just display what `getErrorMessage` returns.

### Why backend-owned validation

Today the rate bounds depend on the cleaner's state, but this could evolve to depend on market data, A/B tests, geography, or other factors. Keeping validation on the backend means:

- **Single source of truth**: No risk of client and server rules diverging.
- **Business rules change without app updates**: New validation logic doesn't require a client release.
- **Simpler client code**: The frontend doesn't need to know *why* something is invalid, only that it is.

## State Management

State is kept deliberately simple:

- **User context** (`UserProvider`): Shared user data available throughout the app via React Context. Hardcoded in `App.tsx` for the exercise, assuming it was already fetched at login time.
- **Local state + prop drilling**: `SetHourlyRateScreen` owns all rate-related state (`hourlyRate`, `newClientRate`, `newClientEnabled`, `isSubmitting`, `submitError`) and passes values/callbacks down as props. No global state management library needed, the state tree is shallow and the data flows are clear.

This approach works well here because:

- Only one screen needs the rate state, so no cross-screen sharing is required.
- The component tree is shallow (2-3 levels deep), so prop drilling is readable, not painful.
- It's easy to test because components receive all their data as props.

In a larger app, I'd consider React Query for server state and keep UI state local unless there's a clear need to share it across distant components.

## Cross-Cutting Concerns

### Analytics

Mock implementation of an analytics service demonstrating how the app would be instrumented. Exports two functions:

- **`identify(user)`**: called once at app startup to set user context. All subsequent events auto-attach user info.
- **`trackEvent(name, properties)`**: tracks user actions with automatic user and timestamp enrichment.

In production, this would be connected to a service like **Amplitude**, **Mixpanel**, or **Segment**. The interface would stay the same; only the internal implementation changes.

#### Error Tracking

Mock implementation of an error tracking service. Exports two functions:

- **`setUser(user)`**: called once at app startup. All subsequent errors auto-attach user info.
- **`trackError(error, context)`**: reports errors with contextual metadata.

In production, this would be connected to **Sentry**, **Datadog**, or **Bugsnag**. All fetch failures in hooks and submit failures are reported with context about which hook/action failed.

Both services push events into the DevTools context, where they appear in the Event Log tab.

## Testing Strategy

Tests are colocated next to the files they test. Run them with `npm test`.

### What we test

**Unit tests:**

- **`StepperControl`**: the most logic-dense UI primitive. Covers increment/decrement, min/max clamping, step size, and button disabling at bounds.
- **`NewClientsRate`**: info variant computes `hourlyRate - marketingFee` correctly, toggle variant shows/hides the stepper based on `enabled`.
- **`useJobsEstimate`**: debounce timing (fires after 500ms, not before), caching (same rate returns cached value without API call), silent failure (keeps last known estimate on error).

**Integration tests:**

- **`SetHourlyRateScreen`**: full screen lifecycle. Covers loading state, renders after config loads, error screen on failure, stepper updates the displayed rate, submit calls the API with the correct payload, inline error on submit failure, "Saving..." state while submitting. Also covers analytics events and error tracking.
- **`Onboarding`**: renders step progress after loading, shows error screen with retry on fetch failure, renders the rate screen once data loads. Also covers analytics and error tracking.

### What we don't test

- Pure presentational components with no logic (`HourlyRateInfo`, `ContinueButton` beyond its disabled state)
- The Dev Tools panel (it's a debugging aid, not production code)
- Exact styling/layout (that's what visual regression tools are for)

## Decision Log


| Decision                                 | Rationale                                                                                                                                                                                                               |
| :----------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Backend-driven client rate UI**        | The`customRateEnabled` flag from the backend determines whether to show the info card or toggle+stepper. Today it depends on the cleaner's state, but could change to A/B tests or market data without a client update. |
| **No client-side validation**            | The backend is the source of truth. Error codes are mapped to messages on the client. Avoids sync issues between client and server rules.                                                                               |
| **One hook per data dependency**         | Keeps each hook simple and independently testable. The loading waterfall is managed by the component tree.                                                                                                              |
| **Plain hooks over React Query**         | Keeps the exercise simple and transparent. In production, I'd use React Query for caching, retries, and deduplication.                                                                                                  |
| **Module-level services with callbacks** | Analytics and error tracking use module-level state (like production SDKs). DevTools registers listeners on mount. Services stay framework-agnostic.                                                                    |
| **`identify()`/`setUser()` pattern**     | Called once at startup to set user context. Every subsequent event/error auto-attaches user info without passing it at every call site. Mirrors Amplitude/Sentry patterns.                                              |
| **Hardcoded user data**                  | Assumes user profile was already fetched at login time. In production, this would come from an auth/session layer.                                                                                                      |
| **No icon library**                      | Using emoji characters for simplicity. In production, we'd use a proper icon set.                                                                                                                                       |

## Dev Tools

A small "DEV" button in the top-right corner opens a panel for testing different app states without modifying code.

![Dev Tools Panel](./docs/devtools.png)

**Config tab:**

- Adjust API delays per endpoint
- Simulate specific error codes per endpoint
- Toggle `customRateEnabled` and override min/max/recommended rates
- Apply & Refetch: triggers all data to reload with the new settings
- Reset All to Defaults

**Event Log tab:**

- Live feed of all analytics events and tracked errors, sorted chronologically
- Each entry shows the event name, user ID, timestamp, and properties
- Errors are visually distinct (red styling)
- Clear button to reset both logs

## Future Improvements

- **Jobs estimate loading state**: Currently the estimate text just updates when the API responds, with no visual feedback while a new estimate is being fetched. A subtle loading indicator (e.g., a skeleton or dimmed text) would give the user better feedback that the value is recalculating after a rate change, especially if the API is slow.
- **Accessibility**: The app currently has no accessibility attributes (`accessibilityLabel`, `accessibilityRole`, `accessibilityValue`, etc.). A proper implementation would include labeling all interactive elements, setting correct roles, adding hints where needed, and running a full a11y audit (e.g., with `react-native-a11y` or Axe) to ensure screen reader support, sufficient contrast, and correct focus order.
- **Localization**: All strings are hardcoded in English. In a production app we'd extract them into a localization layer so the app can support multiple languages. This could be a lightweight custom solution (key-value maps per locale) or a battle-tested library like `react-i18next` or `react-intl` (FormatJS). Currency formatting (`$20/hr`) would also need to be locale-aware.
- **Animations**: Smooth transitions for stepper value changes, loading states, and error appearances. React Native's `Animated` API or `react-native-reanimated` for more complex gestures.
- **Network waterfall reduction**: Parallel fetching or a single aggregated endpoint to eliminate the sequential load of onboarding state → rate config → jobs estimate.
