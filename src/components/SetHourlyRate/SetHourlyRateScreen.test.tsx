import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';

import { SetHourlyRateScreen } from '~/components/SetHourlyRate/SetHourlyRateScreen';
import { DevToolsProvider } from '~/devtools/DevToolsContext';
import * as api from '~/services/api';
import * as analytics from '~/services/analytics';
import { ApiError } from '~/services/errors';
import * as errorTracking from '~/services/errorTracking';

jest.mock('~/services/api');
jest.mock('~/services/analytics');
jest.mock('~/services/errorTracking');

const mockFetchRateConfig = api.fetchRateConfig as jest.MockedFunction<typeof api.fetchRateConfig>;
const mockFetchJobsEstimate = api.fetchJobsEstimate as jest.MockedFunction<
  typeof api.fetchJobsEstimate
>;
const mockSubmitRate = api.submitRate as jest.MockedFunction<typeof api.submitRate>;
const mockTrackEvent = analytics.trackEvent as jest.MockedFunction<typeof analytics.trackEvent>;
const mockTrackError = errorTracking.trackError as jest.MockedFunction<typeof errorTracking.trackError>;

const MOCK_CONFIG = {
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

function renderScreen(onStepComplete = jest.fn()) {
  return render(
    <DevToolsProvider>
      <SetHourlyRateScreen onStepComplete={onStepComplete} />
    </DevToolsProvider>
  );
}

describe('SetHourlyRateScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetchRateConfig.mockResolvedValue(MOCK_CONFIG);
    mockFetchJobsEstimate.mockResolvedValue({ estimatedJobsPerWeek: 4 });
    mockSubmitRate.mockResolvedValue(undefined);
  });

  it('shows loading state initially', () => {
    mockFetchRateConfig.mockReturnValue(new Promise(() => {})); // never resolves
    renderScreen();
    // ActivityIndicator doesn't have text, but screen should not show rate content
    expect(screen.queryByText('Set your hourly rate')).toBeNull();
  });

  it('renders the screen after config loads', async () => {
    renderScreen();
    await waitFor(() => {
      expect(screen.getByText('Set your hourly rate')).toBeTruthy();
    });
  });

  it('shows error screen when config fails to load', async () => {
    mockFetchRateConfig.mockRejectedValue(new ApiError('SERVER_ERROR'));
    renderScreen();
    await waitFor(() => {
      expect(screen.getByText(/went wrong on our end/i)).toBeTruthy();
    });
  });

  it('updates the displayed rate when stepper is pressed', async () => {
    renderScreen();
    await waitFor(() => screen.getByText('$20'));

    fireEvent.press(screen.getByTestId('hourly-rate-increase'));
    expect(screen.getByText('$21')).toBeTruthy();

    fireEvent.press(screen.getByTestId('hourly-rate-decrease'));
    expect(screen.getByText('$20')).toBeTruthy();
  });

  it('calls submitRate and onStepComplete on continue', async () => {
    const onStepComplete = jest.fn();
    renderScreen(onStepComplete);
    await waitFor(() => screen.getByText('Continue'));

    fireEvent.press(screen.getByText('Continue'));

    await waitFor(() => {
      expect(mockSubmitRate).toHaveBeenCalledWith({
        hourlyRate: 20,
        newClientRate: 20,
        newClientEnabled: false,
      });
      expect(onStepComplete).toHaveBeenCalled();
    });
  });

  it('shows inline error when submit fails', async () => {
    mockSubmitRate.mockRejectedValue(new ApiError('RATE_OUT_OF_BOUNDS'));
    renderScreen();
    await waitFor(() => screen.getByText('Continue'));

    fireEvent.press(screen.getByText('Continue'));

    await waitFor(() => {
      expect(screen.getByText(/outside the allowed range/i)).toBeTruthy();
    });
  });

  it('shows Saving... while submitting', async () => {
    mockSubmitRate.mockReturnValue(new Promise(() => {})); // never resolves
    renderScreen();
    await waitFor(() => screen.getByText('Continue'));

    fireEvent.press(screen.getByText('Continue'));

    await waitFor(() => {
      expect(screen.getByText('Saving…')).toBeTruthy();
    });
  });

  describe('analytics', () => {
    it('tracks screen_viewed on mount', async () => {
      renderScreen();
      await waitFor(() => screen.getByText('Set your hourly rate'));

      expect(mockTrackEvent).toHaveBeenCalledWith('screen_viewed', { screen: 'set_hourly_rate' });
    });

    it('tracks rate_changed when stepper is pressed', async () => {
      renderScreen();
      await waitFor(() => screen.getByText('$20'));

      fireEvent.press(screen.getByTestId('hourly-rate-increase'));

      expect(mockTrackEvent).toHaveBeenCalledWith('rate_changed', { rate: 21, previousRate: 20 });
    });

    it('tracks submit_started and submit_succeeded on successful submit', async () => {
      renderScreen();
      await waitFor(() => screen.getByText('Continue'));

      fireEvent.press(screen.getByText('Continue'));

      await waitFor(() => {
        expect(mockTrackEvent).toHaveBeenCalledWith('submit_started', {
          hourlyRate: 20,
          newClientRate: 20,
          newClientEnabled: false,
        });
        expect(mockTrackEvent).toHaveBeenCalledWith('submit_succeeded', { hourlyRate: 20 });
      });
    });

    it('tracks submit_failed on submit error', async () => {
      mockSubmitRate.mockRejectedValue(new ApiError('RATE_OUT_OF_BOUNDS'));
      renderScreen();
      await waitFor(() => screen.getByText('Continue'));

      fireEvent.press(screen.getByText('Continue'));

      await waitFor(() => {
        expect(mockTrackEvent).toHaveBeenCalledWith('submit_failed', { hourlyRate: 20 });
      });
    });

    it('tracks retry_pressed when retry is tapped on error screen', async () => {
      mockFetchRateConfig.mockRejectedValue(new Error('Network error'));
      renderScreen();
      await waitFor(() => screen.getByText('Retry'));

      fireEvent.press(screen.getByText('Retry'));

      expect(mockTrackEvent).toHaveBeenCalledWith('retry_pressed', { source: 'rateConfig' });
    });
  });

  describe('error tracking', () => {
    it('tracks error when submit fails', async () => {
      const error = new ApiError('RATE_OUT_OF_BOUNDS');
      mockSubmitRate.mockRejectedValue(error);
      renderScreen();
      await waitFor(() => screen.getByText('Continue'));

      fireEvent.press(screen.getByText('Continue'));

      await waitFor(() => {
        expect(mockTrackError).toHaveBeenCalledWith(error, { action: 'submitRate', hourlyRate: 20 });
      });
    });
  });
});
