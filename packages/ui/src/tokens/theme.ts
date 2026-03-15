import * as tokens from './index';

export const theme = {
  colors: tokens.colors,
  typography: tokens.typography,
  spacing: tokens.spacing,
  radii: tokens.radii,
  elevation: tokens.elevation,
  motion: tokens.motion,
} as const;

export type Theme = typeof theme;
