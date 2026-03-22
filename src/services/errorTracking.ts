type UserIdentity = { userId: string; [key: string]: unknown };

export type TrackedError = {
  message: string;
  context?: Record<string, unknown>;
  user?: UserIdentity;
  timestamp: number;
};

let onError: ((error: TrackedError) => void) | null = null;
let identifiedUser: UserIdentity | null = null;

export function registerErrorListener(listener: (error: TrackedError) => void) {
  onError = listener;
}

/** Call once at app startup to attach user info to all subsequent errors. */
export function setUser(user: { id: string; [key: string]: unknown }) {
  identifiedUser = { userId: user.id, ...user };
}

export function trackError(error: unknown, context?: Record<string, unknown>) {
  const message = error instanceof Error ? error.message : String(error);
  const tracked: TrackedError = { message, context, user: identifiedUser ?? undefined, timestamp: Date.now() };
  onError?.(tracked);
}
