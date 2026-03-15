export const typography = {
  // Display - use a bold geometric font
  displayLarge: { fontSize: 48, fontWeight: 700, lineHeight: 56, letterSpacing: -1 },
  displayMedium: { fontSize: 36, fontWeight: 700, lineHeight: 44, letterSpacing: -0.5 },
  displaySmall: { fontSize: 28, fontWeight: 600, lineHeight: 36, letterSpacing: -0.5 },
  
  // Heading
  headingLarge: { fontSize: 22, fontWeight: 600, lineHeight: 28 },
  headingMedium: { fontSize: 18, fontWeight: 600, lineHeight: 24 },
  headingSmall: { fontSize: 16, fontWeight: 600, lineHeight: 22 },
  
  // Body
  bodyLarge: { fontSize: 17, fontWeight: 400, lineHeight: 24 },
  bodyMedium: { fontSize: 15, fontWeight: 400, lineHeight: 22 },
  bodySmall: { fontSize: 13, fontWeight: 400, lineHeight: 18 },
  
  // Caption - monospace for technical feel
  caption: { fontSize: 11, fontWeight: 500, lineHeight: 14, fontFamily: 'Menlo' },
  transcript: { fontSize: 16, fontWeight: 400, lineHeight: 24, fontFamily: 'Menlo' },
} as const;
