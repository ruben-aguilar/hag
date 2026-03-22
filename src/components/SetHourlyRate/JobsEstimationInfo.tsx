import { View, Text } from 'react-native';

type JobsEstimationInfoProps = {
  estimatedJobs: number | null;
};

export function JobsEstimationInfo({ estimatedJobs }: JobsEstimationInfoProps) {
  if (estimatedJobs === null) return null;

  return (
    <View className="flex-row items-center gap-12 rounded-12 bg-surface-secondary px-16 py-16">
      <Text className="text-[20px]">📋</Text>
      <Text className="flex-1 font-body text-[14px] leading-[20px] text-text-primary">
        We estimate you'll get <Text className="font-semibold">{estimatedJobs} jobs</Text> a week
      </Text>
    </View>
  );
}
