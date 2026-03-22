export type User = {
  id: string;
  name: string;
  email: string;
  state: string;
  city: string;
  currentPayRate: number | null;
};

export type Step = {
  step: number;
  slug: string;
  completed: boolean;
};

export type OnboardingState = {
  completed: boolean;
  currentStep: number;
  totalSteps: number;
  steps: Step[];
};

export type NewClientRateConfig =
  | { customRateEnabled: false; marketingFee: number }
  | { customRateEnabled: true; minRate: number; maxRate: number; defaultRate: number };

export type RateConfig = {
  minRate: number;
  maxRate: number;
  recommendedRate: number;
  defaultRate: number;
  rateStep: number;
  newClientRate: NewClientRateConfig;
};

export type JobsEstimate = {
  estimatedJobsPerWeek: number;
};

export type RateSubmission = {
  hourlyRate: number;
  newClientRate: number | null;
  newClientEnabled: boolean;
};
