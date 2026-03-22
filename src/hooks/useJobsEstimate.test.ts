import { renderHook, act, waitFor } from '@testing-library/react-native';

import { useJobsEstimate } from '~/hooks/useJobsEstimate';
import * as api from '~/services/api';
import * as errorTracking from '~/services/errorTracking';

jest.mock('~/services/api');
jest.mock('~/services/errorTracking');

const mockFetchJobsEstimate = api.fetchJobsEstimate as jest.MockedFunction<
  typeof api.fetchJobsEstimate
>;
const mockTrackError = errorTracking.trackError as jest.MockedFunction<typeof errorTracking.trackError>;

describe('useJobsEstimate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    mockFetchJobsEstimate.mockResolvedValue({ estimatedJobsPerWeek: 4 });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns null initially', () => {
    const { result } = renderHook(() => useJobsEstimate(20));
    expect(result.current).toBeNull();
  });

  it('fetches estimate after 500ms debounce', async () => {
    const { result } = renderHook(() => useJobsEstimate(20));

    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => {
      expect(mockFetchJobsEstimate).toHaveBeenCalledWith(20);
      expect(result.current).toBe(4);
    });
  });

  it('does not fetch before debounce period', () => {
    renderHook(() => useJobsEstimate(20));

    act(() => {
      jest.advanceTimersByTime(400);
    });

    expect(mockFetchJobsEstimate).not.toHaveBeenCalled();
  });

  it('returns cached value immediately on re-render with same rate', async () => {
    const { result, rerender } = renderHook(({ rate }: { rate: number }) => useJobsEstimate(rate), {
      initialProps: { rate: 20 },
    });

    // First fetch
    act(() => {
      jest.advanceTimersByTime(500);
    });
    await waitFor(() => expect(result.current).toBe(4));

    // Change rate and come back
    rerender({ rate: 25 });
    rerender({ rate: 20 });

    // Should return cached value without new API call
    expect(result.current).toBe(4);
    expect(mockFetchJobsEstimate).toHaveBeenCalledTimes(1);
  });

  it('keeps last known estimate on fetch failure', async () => {
    const { result, rerender } = renderHook(({ rate }: { rate: number }) => useJobsEstimate(rate), {
      initialProps: { rate: 20 },
    });

    // First successful fetch
    act(() => {
      jest.advanceTimersByTime(500);
    });
    await waitFor(() => expect(result.current).toBe(4));

    // Next fetch fails
    mockFetchJobsEstimate.mockRejectedValueOnce(new Error('Network error'));
    rerender({ rate: 25 });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    // Should still show the last known value
    await waitFor(() => {
      expect(result.current).toBe(4);
    });
  });

  describe('error tracking', () => {
    it('tracks error when fetch fails', async () => {
      const error = new Error('Network error');
      mockFetchJobsEstimate.mockRejectedValueOnce(error);

      renderHook(() => useJobsEstimate(20));

      act(() => {
        jest.advanceTimersByTime(500);
      });

      await waitFor(() => {
        expect(mockTrackError).toHaveBeenCalledWith(error, { hook: 'useJobsEstimate', rate: 20 });
      });
    });
  });
});
