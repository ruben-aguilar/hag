type UserIdentity = { userId: string; [key: string]: unknown };

export type AnalyticsEvent = {
  name: string;
  properties?: Record<string, unknown>;
  user?: UserIdentity;
  timestamp: number;
};

let onEvent: ((event: AnalyticsEvent) => void) | null = null;
let identifiedUser: UserIdentity | null = null;

export function registerAnalyticsListener(listener: (event: AnalyticsEvent) => void) {
  onEvent = listener;
}

/** Call it once at app startup to attach user info to all subsequent events. */
export function identify(user: { id: string; [key: string]: unknown }) {
  identifiedUser = { userId: user.id, ...user };
}

export function trackEvent(name: string, properties?: Record<string, unknown>) {
  const event: AnalyticsEvent = {
    name,
    properties,
    user: identifiedUser ?? undefined,
    timestamp: Date.now(),
  };
  onEvent?.(event);
}
