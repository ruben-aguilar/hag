import type { ErrorCode } from '~/services/errors';

export type EndpointKey =
  | 'fetchOnboardingState'
  | 'fetchRateConfig'
  | 'fetchJobsEstimate'
  | 'submitRate';

export type EndpointConfig = {
  delay: number;
  errorCode: ErrorCode | null;
};

export type MockDataOverrides = {
  customRateEnabled: boolean;
  minRate: number;
  maxRate: number;
  recommendedRate: number;
};

export type DevToolsConfig = {
  endpoints: Record<EndpointKey, EndpointConfig>;
  overrides: MockDataOverrides;
};

export const DEFAULT_CONFIG: DevToolsConfig = {
  endpoints: {
    fetchOnboardingState: { delay: 400, errorCode: null },
    fetchRateConfig: { delay: 300, errorCode: null },
    fetchJobsEstimate: { delay: 600, errorCode: null },
    submitRate: { delay: 800, errorCode: null },
  },
  overrides: {
    customRateEnabled: false,
    minRate: 15,
    maxRate: 50,
    recommendedRate: 20,
  },
};

// Module-level mutable config — read by api.ts at call time
export const devToolsConfig: DevToolsConfig = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
