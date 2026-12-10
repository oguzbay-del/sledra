import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Notifications from 'expo-notifications';

export interface TimerConfig {
  initialSeconds: number;
  countDown?: boolean;
  onComplete?: () => void;
}

export function useBackgroundTimer({ initialSeconds, countDown = true, onComplete }: TimerConfig) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [running, setRunning] = useState(false);

  const runningRef = useRef(false);
  const lastTickMsRef = useRef<number>(Date.now());
  const secondsRef = useRef(initialSeconds);

  useEffect(() => {
    secondsRef.current = seconds;
  }, [seconds]);

  useEffect(() => {
    setSeconds(initialSeconds);
    secondsRef.current = initialSeconds;
    setRunning(false);
    runningRef.current = false;
  }, [initialSeconds]);

  useEffect(() => {
    if (running) {
      void activateKeepAwakeAsync('hyrox-timer');
    } else {
      void deactivateKeepAwake('hyrox-timer');
    }
    return () => {
      void deactivateKeepAwake('hyrox-timer');
    };
  }, [running]);

  const applyElapsed = useCallback(
    (deltaSec: number) => {
      if (deltaSec <= 0) return;
      setSeconds((prev) => {
        const next = countDown ? Math.max(0, prev - deltaSec) : prev + deltaSec;
        if (countDown && prev > 0 && next === 0) {
          runningRef.current = false;
          setRunning(false);
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          void Notifications.scheduleNotificationAsync({
            content: {
              title: 'AMS • HYROX Kronometre',
              body: 'İstasyon süresi tamamlandı!',
            },
            trigger: null,
          });
          onComplete?.();
        }
        return next;
      });
    },
    [countDown, onComplete]
  );

  // Interval tick using Date.now() delta
  useEffect(() => {
    if (!running) return;
    lastTickMsRef.current = Date.now();

    const interval = setInterval(() => {
      const now = Date.now();
      const deltaSec = Math.floor((now - lastTickMsRef.current) / 1000);
      if (deltaSec >= 1) {
        lastTickMsRef.current += deltaSec * 1000;
        applyElapsed(deltaSec);
      }
    }, 250);

    return () => clearInterval(interval);
  }, [running, applyElapsed]);

  // Reconcile elapsed time when returning from background
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active' && runningRef.current) {
        const now = Date.now();
        const deltaSec = Math.floor((now - lastTickMsRef.current) / 1000);
        if (deltaSec >= 1) {
          lastTickMsRef.current += deltaSec * 1000;
          applyElapsed(deltaSec);
        }
      }
    });
    return () => sub.remove();
  }, [applyElapsed]);

  const start = useCallback(() => {
    lastTickMsRef.current = Date.now();
    runningRef.current = true;
    setRunning(true);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  const pause = useCallback(() => {
    runningRef.current = false;
    setRunning(false);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const reset = useCallback(
    (targetSeconds = initialSeconds) => {
      runningRef.current = false;
      setRunning(false);
      setSeconds(targetSeconds);
      secondsRef.current = targetSeconds;
      void Haptics.selectionAsync();
    },
    [initialSeconds]
  );

  return { seconds, running, start, pause, reset };
}
