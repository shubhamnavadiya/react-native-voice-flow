import type { VoiceFlowTheme } from './theme.types.js';

const SHARED_SPACING = Object.freeze({
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
});

const SHARED_RADIUS = Object.freeze({
  sm: 6,
  md: 10,
  lg: 14,
  pill: 999,
});

const SHARED_TYPOGRAPHY = Object.freeze({
  titleSize: 22,
  headingSize: 17,
  bodySize: 15,
  captionSize: 13,
  labelSize: 14,
});

export const defaultLightTheme: VoiceFlowTheme = Object.freeze({
  mode: 'light',
  colors: Object.freeze({
    background: '#F8FAFC',
    surface: '#FFFFFF',
    primary: '#6D28D9',
    primarySoft: '#F3E8FF',
    text: '#0F172A',
    textSecondary: '#64748B',
    textOnPrimary: '#FFFFFF',
    success: '#15803D',
    successSoft: '#DCFCE7',
    warning: '#A16207',
    warningSoft: '#FEF9C3',
    error: '#B91C1C',
    errorSoft: '#FEE2E2',
    border: '#E2E8F0',
    disabled: '#CBD5E1',
  }),
  spacing: SHARED_SPACING,
  radius: SHARED_RADIUS,
  typography: SHARED_TYPOGRAPHY,
  borderWidth: 1,
  minTouchTarget: 44,
});

export const defaultDarkTheme: VoiceFlowTheme = Object.freeze({
  mode: 'dark',
  colors: Object.freeze({
    background: '#0B1120',
    surface: '#1E293B',
    primary: '#A78BFA',
    primarySoft: '#2E1065',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textOnPrimary: '#0B1120',
    success: '#4ADE80',
    successSoft: '#052E16',
    warning: '#FACC15',
    warningSoft: '#422006',
    error: '#F87171',
    errorSoft: '#450A0A',
    border: '#334155',
    disabled: '#475569',
  }),
  spacing: SHARED_SPACING,
  radius: SHARED_RADIUS,
  typography: SHARED_TYPOGRAPHY,
  borderWidth: 1,
  minTouchTarget: 44,
});
