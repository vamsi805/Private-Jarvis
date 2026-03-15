import React, { createContext, useContext, ReactNode } from 'react';
import { colors } from '../tokens/colors';
import { typography } from '../tokens/typography';
import { spacing } from '../tokens/spacing';
import { radii } from '../tokens/radii';
import { elevation } from '../tokens/elevation';
import { motion } from '../tokens/motion';

const theme = {
  colors,
  typography,
  spacing,
  radii,
  elevation,
  motion,
} as const;

export type Theme = typeof theme;

const ThemeContext = createContext<Theme | null>(null);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  return React.createElement(
    ThemeContext.Provider,
    { value: theme },
    children
  );
};

export const useTheme = (): Theme => {
  const context = useContext(ThemeContext);
  if (!context) {
    return theme;
  }
  return context;
};

export { theme };
