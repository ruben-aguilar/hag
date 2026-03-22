import { useState } from 'react';
import { Modal, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';

import { useDevTools } from './DevToolsContext';
import type { EndpointKey } from './devToolsConfig';
import type { AnalyticsEvent } from '~/services/analytics';
import { semantic } from '~/ui/colors';
import type { ErrorCode } from '~/services/errors';
import type { TrackedError } from '~/services/errorTracking';

const ENDPOINT_LABELS: Record<EndpointKey, string> = {
  fetchOnboardingState: 'Onboarding State',
  fetchRateConfig: 'Rate Config',
  fetchJobsEstimate: 'Jobs Estimate',
  submitRate: 'Submit Rate',
};

const ENDPOINT_ERROR_CODES: Record<EndpointKey, ErrorCode[]> = {
  fetchOnboardingState: ['NETWORK_ERROR', 'SERVER_ERROR', 'UNAUTHORIZED', 'SESSION_EXPIRED', 'ONBOARDING_NOT_FOUND'],
  fetchRateConfig: ['NETWORK_ERROR', 'SERVER_ERROR', 'UNAUTHORIZED', 'SESSION_EXPIRED'],
  fetchJobsEstimate: ['NETWORK_ERROR', 'SERVER_ERROR'],
  submitRate: ['NETWORK_ERROR', 'SERVER_ERROR', 'UNAUTHORIZED', 'SESSION_EXPIRED', 'RATE_OUT_OF_BOUNDS', 'RATE_ALREADY_SET'],
};

type Tab = 'config' | 'events';

function SectionTitle({ children }: { children: string }) {
  return (
    <Text className="mb-8 font-display text-[13px] font-semibold uppercase tracking-wide text-text-secondary">
      {children}
    </Text>
  );
}

function Divider() {
  return <View className="my-16 h-[1px] bg-border-primary" />;
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function ConfigTab() {
  const { config, updateEndpoint, updateOverrides, resetConfig, triggerRefetch, setIsOpen } =
    useDevTools();

  return (
    <ScrollView className="flex-1 px-20 pt-20" showsVerticalScrollIndicator={false}>
      {/* API Delays */}
      <SectionTitle>API Delays (ms)</SectionTitle>
      {(Object.keys(ENDPOINT_LABELS) as EndpointKey[]).map((key) => (
        <View key={key} className="mb-12 flex-row items-center justify-between">
          <Text className="flex-1 font-body text-[14px] text-text-primary">
            {ENDPOINT_LABELS[key]}
          </Text>
          <TextInput
            className="w-[80px] rounded-8 border border-border-primary px-12 py-6 text-center font-body text-[14px] text-text-primary"
            keyboardType="numeric"
            value={String(config.endpoints[key].delay)}
            onChangeText={(text) => {
              const num = parseInt(text, 10);
              if (!isNaN(num) && num >= 0) {
                updateEndpoint(key, { delay: num });
              }
            }}
          />
        </View>
      ))}

      <Divider />

      {/* Error Simulation */}
      <SectionTitle>Simulate Errors</SectionTitle>
      {(Object.keys(ENDPOINT_LABELS) as EndpointKey[]).map((key) => (
        <View key={key} className="mb-12">
          <Text className="mb-6 font-body text-[14px] text-text-primary">
            {ENDPOINT_LABELS[key]}
          </Text>
          <View className="flex-row flex-wrap gap-4">
            <Pressable
              accessibilityRole="button"
              onPress={() => updateEndpoint(key, { errorCode: null })}
              className={`rounded-8 border px-10 py-6 ${
                config.endpoints[key].errorCode === null
                  ? 'border-border-emphasis bg-surface-emphasis'
                  : 'border-border-primary bg-surface-primary'
              }`}>
              <Text
                className={`font-body text-[11px] ${
                  config.endpoints[key].errorCode === null ? 'text-text-inverse' : 'text-text-primary'
                }`}>
                None
              </Text>
            </Pressable>
            {ENDPOINT_ERROR_CODES[key].map((code) => (
              <Pressable
                accessibilityRole="button"
                key={code}
                onPress={() => updateEndpoint(key, { errorCode: code })}
                className={`rounded-8 border px-10 py-6 ${
                  config.endpoints[key].errorCode === code
                    ? 'border-text-critical bg-fill-critical'
                    : 'border-border-primary bg-surface-primary'
                }`}>
                <Text
                  className={`font-body text-[11px] ${
                    config.endpoints[key].errorCode === code ? 'text-text-critical' : 'text-text-primary'
                  }`}>
                  {code}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}

      <Divider />

      {/* Mock Data Overrides */}
      <SectionTitle>Mock Data Overrides</SectionTitle>

      {/* Custom client rate toggle */}
      <View className="mb-12 flex-row items-center justify-between">
        <Text className="flex-1 font-body text-[14px] text-text-primary">
          Custom Client Rate Enabled
        </Text>
        <Switch
          accessibilityLabel="Custom client rate enabled"
          value={config.overrides.customRateEnabled}
          onValueChange={(value) => updateOverrides({ customRateEnabled: value })}
          trackColor={{ false: semantic.border.primary, true: semantic.surface.emphasis }}
          thumbColor={semantic.surface.primary}
        />
      </View>

      {/* Numeric overrides */}
      {([
        ['minRate', 'Min Rate'] as const,
        ['maxRate', 'Max Rate'] as const,
        ['recommendedRate', 'Recommended Rate'] as const,
      ]).map(([field, label]) => (
        <View key={field} className="mb-12 flex-row items-center justify-between">
          <Text className="flex-1 font-body text-[14px] text-text-primary">{label}</Text>
          <TextInput
            className="w-[80px] rounded-8 border border-border-primary px-12 py-6 text-center font-body text-[14px] text-text-primary"
            keyboardType="numeric"
            value={String(config.overrides[field])}
            onChangeText={(text) => {
              const num = parseInt(text, 10);
              if (!isNaN(num) && num >= 0) {
                updateOverrides({ [field]: num });
              }
            }}
          />
        </View>
      ))}

      <Divider />

      {/* Actions */}
      <SectionTitle>Actions</SectionTitle>
      <View className="gap-8 pb-40">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Apply and refetch onboarding and rate config"
          onPress={() => {
            triggerRefetch('onboarding');
            triggerRefetch('rateConfig');
            setIsOpen(false);
          }}
          className="items-center rounded-12 bg-button-fill-primary py-12">
          <Text className="font-display text-[14px] font-semibold text-text-primary">
            Apply & Refetch
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reset all dev tools to defaults"
          onPress={() => {
            resetConfig();
          }}
          className="items-center rounded-8 border border-border-primary py-12">
          <Text className="font-display text-[14px] font-semibold text-text-secondary">
            Reset All to Defaults
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function EventLogEntry({ label, time, userId, detail, isError }: { label: string; time: string; userId?: string; detail?: string; isError?: boolean }) {
  return (
    <View className={`mb-8 rounded-8 px-12 py-8 ${isError ? 'bg-fill-critical' : 'bg-surface-secondary'}`}>
      <View className="flex-row items-center justify-between">
        <Text className={`font-display text-[13px] font-semibold ${isError ? 'text-text-critical' : 'text-text-primary'}`}>
          {label}
        </Text>
        <Text className="font-body text-[11px] text-text-secondary">{time}</Text>
      </View>
      {userId && (
        <Text className="mt-2 font-body text-[11px] text-text-secondary">{userId}</Text>
      )}
      {detail && (
        <Text className="mt-2 font-body text-[12px] text-text-secondary" numberOfLines={2}>
          {detail}
        </Text>
      )}
    </View>
  );
}

function EventLogTab() {
  const { analyticsEvents, trackedErrors, clearEventLog } = useDevTools();

  // Merge and sort all events chronologically (newest first)
  const allEntries: { type: 'event' | 'error'; data: AnalyticsEvent | TrackedError }[] = [
    ...analyticsEvents.map((e) => ({ type: 'event' as const, data: e })),
    ...trackedErrors.map((e) => ({ type: 'error' as const, data: e })),
  ].sort((a, b) => b.data.timestamp - a.data.timestamp);

  return (
    <View className="flex-1">
      <View className="flex-row items-center justify-between px-20 pt-12">
        <Text className="font-body text-[13px] text-text-secondary">
          {analyticsEvents.length} events, {trackedErrors.length} errors
        </Text>
        <Pressable onPress={clearEventLog}>
          <Text className="font-display text-[13px] font-semibold text-text-secondary">Clear</Text>
        </Pressable>
      </View>

      <ScrollView className="flex-1 px-20 pt-12" showsVerticalScrollIndicator={false}>
        {allEntries.length === 0 && (
          <Text className="py-40 text-center font-body text-[14px] text-text-secondary">
            No events yet. Interact with the app to see events here.
          </Text>
        )}
        {allEntries.map((entry, i) => {
          if (entry.type === 'error') {
            const err = entry.data as TrackedError;
            return (
              <EventLogEntry
                key={`err-${i}`}
                label={err.message}
                time={formatTime(err.timestamp)}
                userId={err.user?.userId}
                detail={err.context ? JSON.stringify(err.context) : undefined}
                isError
              />
            );
          }
          const evt = entry.data as AnalyticsEvent;
          return (
            <EventLogEntry
              key={`evt-${i}`}
              label={evt.name}
              time={formatTime(evt.timestamp)}
              userId={evt.user?.userId}
              detail={evt.properties ? JSON.stringify(evt.properties) : undefined}
            />
          );
        })}
        <View className="h-40" />
      </ScrollView>
    </View>
  );
}

export function DevToolsPanel() {
  const { isOpen, setIsOpen } = useDevTools();
  const [activeTab, setActiveTab] = useState<Tab>('config');

  if (!isOpen) return null;

  return (
    <Modal
      visible={isOpen}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setIsOpen(false)}>
      <View className="flex-1 bg-surface-primary">
        {/* Header */}
        <View className="border-b border-border-primary px-20 pb-12 pt-16">
          <View className="flex-row items-center justify-between">
            <Text className="font-display text-[20px] font-semibold text-text-primary">
              Dev Tools
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close dev tools" onPress={() => setIsOpen(false)}>
              <Text className="font-display text-[16px] text-text-secondary">Done</Text>
            </Pressable>
          </View>

          {/* Tabs */}
          <View className="mt-12 flex-row gap-4">
            {([['config', 'Config'], ['events', 'Event Log']] as const).map(([tab, label]) => (
              <Pressable
                accessibilityRole="button"
                key={tab}
                onPress={() => setActiveTab(tab)}
                className={`flex-1 items-center rounded-8 py-8 ${
                  activeTab === tab ? 'bg-surface-emphasis' : 'bg-surface-secondary'
                }`}>
                <Text
                  className={`font-display text-[13px] font-semibold ${
                    activeTab === tab ? 'text-text-inverse' : 'text-text-primary'
                  }`}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {activeTab === 'config' ? <ConfigTab /> : <EventLogTab />}
      </View>
    </Modal>
  );
}
