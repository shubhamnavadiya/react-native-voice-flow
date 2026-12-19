export interface VoiceFlowColors {
  readonly background: string;
  readonly surface: string;
  readonly primary: string;
  readonly primarySoft: string;
  readonly text: string;
  readonly textSecondary: string;
  readonly textOnPrimary: string;
  readonly success: string;
  readonly successSoft: string;
  readonly warning: string;
  readonly warningSoft: string;
  readonly error: string;
  readonly errorSoft: string;
  readonly border: string;
  readonly disabled: string;
}

export interface VoiceFlowSpacing {
  readonly xs: number;
  readonly sm: number;
  readonly md: number;
  readonly lg: number;
  readonly xl: number;
}

export interface VoiceFlowRadius {
  readonly sm: number;
  readonly md: number;
  readonly lg: number;
  readonly pill: number;
}

export interface VoiceFlowTypography {
  readonly titleSize: number;
  readonly headingSize: number;
  readonly bodySize: number;
  readonly captionSize: number;
  readonly labelSize: number;
}

export interface VoiceFlowTheme {
  readonly mode: 'light' | 'dark';
  readonly colors: VoiceFlowColors;
  readonly spacing: VoiceFlowSpacing;
  readonly radius: VoiceFlowRadius;
  readonly typography: VoiceFlowTypography;
  readonly borderWidth: number;
  readonly minTouchTarget: number;
}

export type VoiceFlowThemeOverride = Partial<{
  readonly mode: 'light' | 'dark';
  readonly colors: Partial<VoiceFlowColors>;
  readonly spacing: Partial<VoiceFlowSpacing>;
  readonly radius: Partial<VoiceFlowRadius>;
  readonly typography: Partial<VoiceFlowTypography>;
  readonly borderWidth: number;
  readonly minTouchTarget: number;
}>;
