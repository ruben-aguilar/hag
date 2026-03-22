import { devToolsConfig } from '~/devtools/devToolsConfig';
import { ApiError } from '~/services/errors';
import type { JobsEstimate, OnboardingState, RateConfig, RateSubmission } from '~/types';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function maybeThrow(key: keyof typeof devToolsConfig.endpoints) {
  const { errorCode } = devToolsConfig.endpoints[key];
  if (errorCode) {
    throw new ApiError(errorCode);
  }
}

// In production, userId would be sent to the backend. Kept in the signature to document the API contract.
export async function fetchOnboardingState(_userId: string): Promise<OnboardingState> {
  await delay(devToolsConfig.endpoints.fetchOnboardingState.delay);
  maybeThrow('fetchOnboardingState');
  return {
    completed: false,
    currentStep: 2,
    totalSteps: 7,
    steps: [
      { step: 1, slug: 'profile', completed: true },
      { step: 2, slug: 'hourly-rate', completed: false },
      { step: 3, slug: 'availability', completed: false },
      { step: 4, slug: 'experience', completed: false },
      { step: 5, slug: 'background-check', completed: false },
      { step: 6, slug: 'documents', completed: false },
      { step: 7, slug: 'review', completed: false },
    ],
  };
}

export async function fetchRateConfig(): Promise<RateConfig> {
  const { overrides } = devToolsConfig;
  await delay(devToolsConfig.endpoints.fetchRateConfig.delay);
  maybeThrow('fetchRateConfig');
  return {
    minRate: overrides.minRate,
    maxRate: overrides.maxRate,
    recommendedRate: overrides.recommendedRate,
    defaultRate: 20,
    rateStep: 1,
    newClientRate: overrides.customRateEnabled
      ? { customRateEnabled: true, minRate: 10, maxRate: overrides.maxRate, defaultRate: 20 }
      : { customRateEnabled: false, marketingFee: 5 },
  };
}

export async function fetchJobsEstimate(rate: number): Promise<JobsEstimate> {
  await delay(devToolsConfig.endpoints.fetchJobsEstimate.delay);
  maybeThrow('fetchJobsEstimate');
  const estimatedJobsPerWeek = Math.max(1, Math.round(8 - (rate - 15) * 0.2));
  return { estimatedJobsPerWeek };
}

// In production, payload would be sent to the backend. Kept in the signature to document the API contract.
export async function submitRate(_payload: RateSubmission): Promise<void> {
  await delay(devToolsConfig.endpoints.submitRate.delay);
  maybeThrow('submitRate');
}
