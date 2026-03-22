import { View, Text, Pressable } from 'react-native';

type StepperSize = 'sm' | 'lg';

type StepperControlProps = {
  value: number;
  minValue: number;
  maxValue: number;
  step?: number;
  size?: StepperSize;
  formatValue?: (value: number) => string;
  onChange: (value: number) => void;
  testID?: string;
};

const sizeStyles = {
  sm: {
    button: 'h-[32px] w-[32px]',
    buttonText: 'text-[16px]',
    valueText: 'min-w-[60px] font-body text-[14px] text-text-primary',
  },
  lg: {
    button: 'h-[44px] w-[44px]',
    buttonText: 'text-[20px]',
    valueText: 'font-display text-[64px] font-semibold leading-[76px] text-text-primary',
  },
};

export function StepperControl({
  value,
  minValue,
  maxValue,
  step = 1,
  size = 'sm',
  formatValue = (v) => `$${v}/hr`,
  onChange,
  testID = 'stepper',
}: StepperControlProps) {
  const isAtMin = value <= minValue;
  const isAtMax = value >= maxValue;
  const styles = sizeStyles[size];

  const handleDecrement = () => {
    if (!isAtMin) {
      onChange(Math.max(minValue, value - step));
    }
  };

  const handleIncrement = () => {
    if (!isAtMax) {
      onChange(Math.min(maxValue, value + step));
    }
  };

  return (
    <View className="flex-row items-center gap-20">
      <Pressable
        onPress={handleDecrement}
        disabled={isAtMin}
        className={`${styles.button} items-center justify-center rounded-round border border-border-primary`}
        style={isAtMin ? { opacity: 0.4 } : undefined}
        testID={`${testID}-decrease`}>
        <Text className={`${styles.buttonText} font-display text-text-primary`}>−</Text>
      </Pressable>

      <Text className={`${styles.valueText} text-center`}>{formatValue(value)}</Text>

      <Pressable
        onPress={handleIncrement}
        disabled={isAtMax}
        className={`${styles.button} items-center justify-center rounded-round border border-border-primary`}
        style={isAtMax ? { opacity: 0.4 } : undefined}
        testID={`${testID}-increase`}>
        <Text className={`${styles.buttonText} font-display text-text-primary`}>+</Text>
      </Pressable>
    </View>
  );
}
