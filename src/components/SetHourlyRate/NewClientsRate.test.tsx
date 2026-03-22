import { render, screen, fireEvent } from '@testing-library/react-native';

import { NewClientsRate } from '~/components/SetHourlyRate/NewClientsRate';

describe('NewClientsRate', () => {
  describe('info variant', () => {
    it('displays the computed new client rate', () => {
      render(<NewClientsRate variant="info" hourlyRate={20} marketingFee={5} />);
      expect(screen.getByText('$15/hr')).toBeTruthy();
    });

    it('shows the marketing fee explanation', () => {
      render(<NewClientsRate variant="info" hourlyRate={25} marketingFee={5} />);
      expect(
        screen.getByText('A $5/hr marketing fee will apply to your rate for new clients.')
      ).toBeTruthy();
    });

    it('updates when hourlyRate changes', () => {
      const { rerender } = render(
        <NewClientsRate variant="info" hourlyRate={20} marketingFee={5} />
      );
      expect(screen.getByText('$15/hr')).toBeTruthy();

      rerender(<NewClientsRate variant="info" hourlyRate={30} marketingFee={5} />);
      expect(screen.getByText('$25/hr')).toBeTruthy();
    });
  });

  describe('toggle variant', () => {
    const toggleProps = {
      variant: 'toggle' as const,
      enabled: false,
      onToggle: jest.fn(),
      newClientRate: 20,
      onRateChange: jest.fn(),
      minRate: 10,
      maxRate: 50,
    };

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('shows the toggle switch', () => {
      render(<NewClientsRate {...toggleProps} />);
      expect(screen.getByTestId('new-client-rate-toggle')).toBeTruthy();
    });

    it('hides the stepper when disabled', () => {
      render(<NewClientsRate {...toggleProps} enabled={false} />);
      expect(screen.queryByText('New clients')).toBeNull();
    });

    it('shows the stepper when enabled', () => {
      render(<NewClientsRate {...toggleProps} enabled={true} />);
      expect(screen.getByText('New clients')).toBeTruthy();
      expect(screen.getByText('$20/hr')).toBeTruthy();
    });

    it('calls onRateChange when stepper buttons are pressed', () => {
      render(<NewClientsRate {...toggleProps} enabled={true} />);
      fireEvent.press(screen.getByTestId('new-client-rate-increase'));
      expect(toggleProps.onRateChange).toHaveBeenCalledWith(21);
    });
  });
});
