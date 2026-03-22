/** Error codes returned by the backend. */
export type ErrorCode =
  | 'NETWORK_ERROR'
  | 'SERVER_ERROR'
  | 'UNAUTHORIZED'
  | 'SESSION_EXPIRED'
  | 'RATE_OUT_OF_BOUNDS'
  | 'RATE_ALREADY_SET'
  | 'ONBOARDING_NOT_FOUND'
  | 'ONBOARDING_STEP_LOCKED';

export class ApiError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = 'ApiError';
  }
}

/** Maps error codes to user-facing messages. */
const ERROR_MESSAGES: Record<ErrorCode, string> = {
  NETWORK_ERROR: "We couldn't reach our servers. Check your connection and give it another sweep.",
  SERVER_ERROR: "Something went wrong on our end. Let's give it another polish.",
  UNAUTHORIZED: "Looks like your session isn't valid. Try logging in again.",
  SESSION_EXPIRED: 'Your session has expired. Please log back in to continue.',
  RATE_OUT_OF_BOUNDS: "That rate is outside the allowed range. Let's dust off and try a different one.",
  RATE_ALREADY_SET: 'Your rate has already been set. Contact support if you need to change it.',
  ONBOARDING_NOT_FOUND: "We couldn't find your onboarding info. Let's sweep up and try again.",
  ONBOARDING_STEP_LOCKED: "This step isn't available yet. Complete the previous steps first.",
};

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return ERROR_MESSAGES[error.code];
  }
  return ERROR_MESSAGES.NETWORK_ERROR;
}
