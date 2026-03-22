import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';

import { Onboarding } from '~/components/Onboarding/Onboarding';
import { DevToolsProvider } from '~/devtools/DevToolsContext';
import { UserProvider } from '~/hooks/UserContext';
import * as api from '~/services/api';
import * as analytics from '~/services/analytics';
import { ApiError } from '~/services/errors';
import * as errorTracking from '~/services/errorTracking';

jest.mock('~/services/api');
jest.mock('~/services/analytics');
jest.mock('~/services/errorTracking');

const mockFetchOnboardingState = api.fetchOnboardingState as jest.MockedFunction<
  typeof api.fetchOnboardingState
>;
const mockFetchRateConfig = api.fetchRateConfig as jest.MockedFunction<typeof api.fetchRateConfig>;
const mockFetchJobsEstimate = api.fetchJobsEstimate as jest.MockedFunction<
  typeof api.fetchJobsEstimate
>;
const mockTrackEvent = analytics.trackEvent as jest.MockedFunction<typeof analytics.trackEvent>;
const mockTrackError = errorTracking.trackError as jest.MockedFunction<typeof errorTracking.trackError>;

const MOCK_USER = {
  id: 'usr_123',
  name: 'Jane',
  email: 'jane@test.com',
  state: 'CA',
  city: 'LA',
  currentPayRate: null,
};

const MOCK_ONBOARDING = {
  completed: false,
  currentStep: 2,
  totalSteps: 7,
  steps: [
    { step: 1, slug: 'profile', completed: true },
    { step: 2, slug: 'hourly-rate', completed: false },
  ],
};

const MOCK_RATE_CONFIG = {
  minRate: 15,
  maxRate: 50,
  recommendedRate: 20,
  defaultRate: 20,
  rateStep: 1,
  newClientRate: {
    customRateEnabled: true as const,
    minRate: 10,
    maxRate: 50,
    defaultRate: 20,
  },
};

function renderOnboarding() {
  return render(
    <DevToolsProvider>
      <UserProvider value={MOCK_USER}>
        <Onboarding />
      </UserProvider>
    </DevToolsProvider>
  );
}

describe('Onboarding', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetchOnboardingState.mockResolvedValue(MOCK_ONBOARDING);
    mockFetchRateConfig.mockResolvedValue(MOCK_RATE_CONFIG);
    mockFetchJobsEstimate.mockResolvedValue({ estimatedJobsPerWeek: 4 });
  });

  it('renders step progress after loading', async () => {
    renderOnboarding();
    await waitFor(() => {
      expect(screen.getByText('Step 2 of 7')).toBeTruthy();
    });
  });

  it('renders the rate screen after loading', async () => {
    renderOnboarding();
    await waitFor(() => {
      expect(screen.getByText('Set your hourly rate')).toBeTruthy();
    });
  });

  it('shows error screen when onboarding fetch fails', async () => {
    mockFetchOnboardingState.mockRejectedValue(new ApiError('ONBOARDING_NOT_FOUND'));
    renderOnboarding();
    await waitFor(() => {
      expect(screen.getByText(/couldn't find your onboarding/i)).toBeTruthy();
    });
  });

  it('shows retry button on error', async () => {
    mockFetchOnboardingState.mockRejectedValue(new ApiError('ONBOARDING_NOT_FOUND'));
    renderOnboarding();
    await waitFor(() => {
      expect(screen.getByText('Retry')).toBeTruthy();
    });
  });

  describe('analytics', () => {
    it('tracks retry_pressed when retry button is tapped', async () => {
      mockFetchOnboardingState.mockRejectedValue(new Error('Failed'));
      renderOnboarding();
      await waitFor(() => screen.getByText('Retry'));

      fireEvent.press(screen.getByText('Retry'));

      expect(mockTrackEvent).toHaveBeenCalledWith('retry_pressed', { source: 'onboarding' });
    });
  });

  describe('error tracking', () => {
    it('tracks error when onboarding fetch fails', async () => {
      const error = new ApiError('ONBOARDING_NOT_FOUND');
      mockFetchOnboardingState.mockRejectedValue(error);
      renderOnboarding();

      await waitFor(() => {
        expect(mockTrackError).toHaveBeenCalledWith(error, { hook: 'useOnboarding', userId: 'usr_123' });
      });
    });
  });
});
