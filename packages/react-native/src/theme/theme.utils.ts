import { defaultDarkTheme, defaultLightTheme } from './defaultTheme.js';
import type { VoiceFlowTheme, VoiceFlowThemeOverride } from './theme.types.js';

export function resolveTheme(
  baseOrScheme: VoiceFlowTheme | 'light' | 'dark' = 'light',
  override?: VoiceFlowThemeOverride,
): VoiceFlowTheme {
  const base =
    typeof baseOrScheme === 'string'
      ? baseOrScheme === 'dark'
        ? defaultDarkTheme
        : defaultLightTheme
      : baseOrScheme;

  if (!override) {
    return base;
  }

  return Object.freeze({
    mode: override.mode ?? base.mode,
    colors: Object.freeze({ ...base.colors, ...override.colors }),
    spacing: Object.freeze({ ...base.spacing, ...override.spacing }),
    radius: Object.freeze({ ...base.radius, ...override.radius }),
    typography: Object.freeze({ ...base.typography, ...override.typography }),
    borderWidth: override.borderWidth ?? base.borderWidth,
    minTouchTarget: override.minTouchTarget ?? base.minTouchTarget,
  });
}
