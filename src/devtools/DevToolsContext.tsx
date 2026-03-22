import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

import {
  DEFAULT_CONFIG,
  devToolsConfig,
  type DevToolsConfig,
  type EndpointConfig,
  type EndpointKey,
  type MockDataOverrides,
} from './devToolsConfig';
import { registerAnalyticsListener, type AnalyticsEvent } from '~/services/analytics';
import { registerErrorListener, type TrackedError } from '~/services/errorTracking';

type RefetchKey = 'onboarding' | 'rateConfig';

type DevToolsContextValue = {
  config: DevToolsConfig;
  updateEndpoint: (key: EndpointKey, patch: Partial<EndpointConfig>) => void;
  updateOverrides: (patch: Partial<MockDataOverrides>) => void;
  resetConfig: () => void;
  registerRefetch: (key: RefetchKey, fn: () => void) => void;
  triggerRefetch: (key: RefetchKey) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  analyticsEvents: AnalyticsEvent[];
  trackedErrors: TrackedError[];
  clearEventLog: () => void;
};

const DevToolsContext = createContext<DevToolsContextValue | null>(null);

function syncToModule(config: DevToolsConfig) {
  Object.assign(devToolsConfig.endpoints, config.endpoints);
  Object.assign(devToolsConfig.overrides, config.overrides);
}

export function DevToolsProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<DevToolsConfig>(
    JSON.parse(JSON.stringify(DEFAULT_CONFIG))
  );
  const [isOpen, setIsOpen] = useState(false);
  const refetchMap = useRef<Map<RefetchKey, () => void>>(new Map());
  const [analyticsEvents, setAnalyticsEvents] = useState<AnalyticsEvent[]>([]);
  const [trackedErrors, setTrackedErrors] = useState<TrackedError[]>([]);

  useEffect(() => {
    registerAnalyticsListener((event) => {
      setAnalyticsEvents((prev) => [...prev, event]);
    });
    registerErrorListener((error) => {
      setTrackedErrors((prev) => [...prev, error]);
    });
  }, []);

  const clearEventLog = useCallback(() => {
    setAnalyticsEvents([]);
    setTrackedErrors([]);
  }, []);

  const updateEndpoint = useCallback((key: EndpointKey, patch: Partial<EndpointConfig>) => {
    setConfig((prev) => {
      const next = {
        ...prev,
        endpoints: {
          ...prev.endpoints,
          [key]: { ...prev.endpoints[key], ...patch },
        },
      };
      syncToModule(next);
      return next;
    });
  }, []);

  const updateOverrides = useCallback((patch: Partial<MockDataOverrides>) => {
    setConfig((prev) => {
      const next = {
        ...prev,
        overrides: { ...prev.overrides, ...patch },
      };
      syncToModule(next);
      return next;
    });
  }, []);

  const resetConfig = useCallback(() => {
    const fresh: DevToolsConfig = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    setConfig(fresh);
    syncToModule(fresh);
  }, []);

  const registerRefetch = useCallback((key: RefetchKey, fn: () => void) => {
    refetchMap.current.set(key, fn);
  }, []);

  const triggerRefetch = useCallback((key: RefetchKey) => {
    refetchMap.current.get(key)?.();
  }, []);

  return (
    <DevToolsContext.Provider
      value={{
        config,
        updateEndpoint,
        updateOverrides,
        resetConfig,
        registerRefetch,
        triggerRefetch,
        isOpen,
        setIsOpen,
        analyticsEvents,
        trackedErrors,
        clearEventLog,
      }}>
      {children}
    </DevToolsContext.Provider>
  );
}

export function useDevTools(): DevToolsContextValue {
  const ctx = useContext(DevToolsContext);
  if (!ctx) {
    throw new Error('useDevTools must be used within a DevToolsProvider');
  }
  return ctx;
}

export function useDevToolsRefetch(key: RefetchKey, refetchFn: () => void) {
  const { registerRefetch } = useDevTools();
  useEffect(() => {
    registerRefetch(key, refetchFn);
  }, [key, refetchFn, registerRefetch]);
}
