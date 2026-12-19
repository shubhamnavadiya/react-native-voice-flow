import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

export interface AppStateLifecycleOptions {
  /** Whether this hook should react to AppState transitions. */
  readonly enabled?: boolean;
  /** Invoked when app transitions from active to background/inactive. */
  readonly onBackground: () => void;
  /** Optional notification when app returns to active (never auto-resumes audio/session). */
  readonly onForeground?: () => void;
}

/**
 * Listens to React Native AppState changes so active simulated/future sessions
 * pause or stop cleanly on backgrounding and NEVER auto-resume on foreground.
 */
export function useAppStateLifecycle(options: AppStateLifecycleOptions): void {
  const onBackgroundRef = useRef(options.onBackground);
  const onForegroundRef = useRef(options.onForeground);
  const prevStateRef = useRef<string | null | undefined>(AppState.currentState);

  onBackgroundRef.current = options.onBackground;
  onForegroundRef.current = options.onForeground;

  const enabled = options.enabled ?? true;

  useEffect(() => {
    if (!enabled) {
      return;
    }
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      const prev = prevStateRef.current;
      prevStateRef.current = nextState;

      if (
        prev !== 'background' &&
        prev !== 'inactive' &&
        (nextState === 'background' || nextState === 'inactive')
      ) {
        onBackgroundRef.current();
      } else if (prev !== 'active' && nextState === 'active') {
        onForegroundRef.current?.();
      }
    });

    return () => {
      // Guard against test environments (e.g., jest-expo defaults) where the mocked
      // AppState.addEventListener returns undefined instead of a subscription handle.
      const sub: unknown = subscription;
      if (sub !== null && typeof sub === 'object' && 'remove' in sub) {
        const remove = (sub as { remove?: unknown }).remove;
        if (typeof remove === 'function') {
          (remove as () => void).call(sub);
        }
      }
    };
  }, [enabled]);
}
