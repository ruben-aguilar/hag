import { render, screen, fireEvent } from '@testing-library/react-native';

import { StepperControl } from '~/components/StepperControl';

describe('StepperControl', () => {
  const defaultProps = {
    value: 20,
    minValue: 15,
    maxValue: 50,
    step: 1,
    onChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('displays the formatted value', () => {
    render(<StepperControl {...defaultProps} formatValue={(v) => `$${v}/hr`} />);
    expect(screen.getByText('$20/hr')).toBeTruthy();
  });

  it('increments the value on plus press', () => {
    render(<StepperControl {...defaultProps} />);
    fireEvent.press(screen.getByTestId('stepper-increase'));
    expect(defaultProps.onChange).toHaveBeenCalledWith(21);
  });

  it('decrements the value on minus press', () => {
    render(<StepperControl {...defaultProps} />);
    fireEvent.press(screen.getByTestId('stepper-decrease'));
    expect(defaultProps.onChange).toHaveBeenCalledWith(19);
  });

  it('respects the step size', () => {
    render(<StepperControl {...defaultProps} step={5} />);
    fireEvent.press(screen.getByTestId('stepper-increase'));
    expect(defaultProps.onChange).toHaveBeenCalledWith(25);
  });

  it('does not decrement below minValue', () => {
    render(<StepperControl {...defaultProps} value={15} />);
    fireEvent.press(screen.getByTestId('stepper-decrease'));
    expect(defaultProps.onChange).not.toHaveBeenCalled();
  });

  it('does not increment above maxValue', () => {
    render(<StepperControl {...defaultProps} value={50} />);
    fireEvent.press(screen.getByTestId('stepper-increase'));
    expect(defaultProps.onChange).not.toHaveBeenCalled();
  });

  it('clamps to minValue when step would go below', () => {
    render(<StepperControl {...defaultProps} value={17} step={5} />);
    fireEvent.press(screen.getByTestId('stepper-decrease'));
    expect(defaultProps.onChange).toHaveBeenCalledWith(15);
  });

  it('clamps to maxValue when step would go above', () => {
    render(<StepperControl {...defaultProps} value={48} step={5} />);
    fireEvent.press(screen.getByTestId('stepper-increase'));
    expect(defaultProps.onChange).toHaveBeenCalledWith(50);
  });
});
