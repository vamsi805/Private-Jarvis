# UI Package - Design System

## Overview

The `@private-jarvis/ui` package implements the "quiet cockpit" design system - a dark, focused interface inspired by pilot cockpits. The design prioritizes minimal visual noise, clear voice state indication, and technical aesthetics.

## Location
```
packages/ui/src/
├── tokens/              # Design tokens (colors, typography, spacing, etc.)
│   ├── colors.ts
│   ├── typography.ts
│   ├── spacing.ts
│   ├── radii.ts
│   ├── elevation.ts
│   ├── motion.ts
│   ├── index.ts
│   └── theme.ts
├── components/          # Reusable UI components
│   ├── AssistantSheet.tsx
│   ├── VoiceStateIndicator.tsx
│   ├── TranscriptView.tsx
│   ├── MicButton.tsx
│   ├── ConfirmationCard.tsx
│   ├── CapabilityWarning.tsx
│   └── ModelBadge.tsx
├── hooks/               # Custom React hooks
│   └── useVoiceSession.ts
├── theme/               # Theme provider
│   └── index.ts
├── types/               # TypeScript types
│   └── voice.ts
└── index.ts             # Main exports
```

---

## Design Tokens

### Design Philosophy: "Quiet Cockpit"

The design draws inspiration from aircraft cockpits:
- **Dark backgrounds** - Reduces eye strain, like instrument panels
- **High contrast text** - Critical information stands out
- **Monospace fonts** - Technical, precise feel
- **Color-coded states** - Instant recognition of voice/risk states
- **Minimal decoration** - Everything serves a purpose

---

## colors.ts - Color System

### Core Colors
```typescript
background: '#0A0A0B',        // Main app background - near black
backgroundElevated: '#141416', // Cards, sheets - slightly lighter
backgroundSurface: '#1C1C1F',  // Buttons, inputs - surface level
```

### Text Colors
```typescript
textPrimary: '#FFFFFF',     // Main text - pure white
textSecondary: '#A1A1A6',  // Subtitles, descriptions
textTertiary: '#6B6B70',   // Placeholders, disabled
```

### Accent Colors (Cyan/Teal)
```typescript
accent: '#00D4FF',      // Primary accent - bright cyan
accentMuted: '#00A3C7', // Pressed/hover state
accentDim: '#004D5C',   // Disabled, backgrounds
```

### Voice State Colors
```typescript
voiceIdle: '#6B6B70',      // Gray - not active
voiceArming: '#FFB800',    // Yellow - preparing
voiceListening: '#00FF88',  // Green - active
voiceThinking: '#00D4FF',  // Cyan - processing
voiceSpeaking: '#FF6B00',  // Orange - outputting
voiceConfirming: '#FFB800', // Yellow - awaiting
```

### Risk State Colors
```typescript
riskLow: '#00FF88',        // Green - safe to proceed
riskMedium: '#FFB800',     // Yellow - caution
riskHigh: '#FF6B00',       // Orange - warning
riskCritical: '#FF2D55',   // Red - danger
```

### Permission State Colors
```typescript
permissionGranted: '#00FF88',  // Green - allowed
permissionDenied: '#FF2D55',  // Red - blocked
permissionPending: '#FFB800', // Yellow - waiting
```

---

## typography.ts - Typography System

### Font Approach
- **Display/Headings**: Bold, geometric sans-serif
- **Body**: Clean sans-serif for readability  
- **Caption/Transcript**: Monospace (Menlo) for technical data

### Scale
```typescript
// Display - Large headers
displayLarge: { fontSize: 48, fontWeight: 700, lineHeight: 56, letterSpacing: -1 }
displayMedium: { fontSize: 36, fontWeight: 700, lineHeight: 44, letterSpacing: -0.5 }
displaySmall: { fontSize: 28, fontWeight: 600, lineHeight: 36, letterSpacing: -0.5 }

// Heading - Section titles
headingLarge: { fontSize: 22, fontWeight: 600, lineHeight: 28 }
headingMedium: { fontSize: 18, fontWeight: 600, lineHeight: 24 }
headingSmall: { fontSize: 16, fontWeight: 600, lineHeight: 22 }

// Body - Main content
bodyLarge: { fontSize: 17, fontWeight: 400, lineHeight: 24 }
bodyMedium: { fontSize: 15, fontWeight: 400, lineHeight: 22 }
bodySmall: { fontSize: 13, fontWeight: 400, lineHeight: 18 }

// Caption - Technical, monospace
caption: { fontSize: 11, fontWeight: 500, lineHeight: 14, fontFamily: 'Menlo' }
transcript: { fontSize: 16, fontWeight: 400, lineHeight: 24, fontFamily: 'Menlo' }
```

---

## spacing.ts - Spacing Scale

Uses a 4px base unit:
```typescript
xxs: 2,   // Tight spacing
xs: 4,    // Icon gaps
sm: 8,     // Tight components
md: 12,    // Default spacing
lg: 16,    // Section spacing
xl: 24,    // Large gaps
xxl: 32,   // Section separation
xxxl: 48,  // Major sections
```

---

## radii.ts - Border Radius

```typescript
none: 0,     // No rounding
sm: 4,       // Small elements
md: 8,       // Buttons, inputs
lg: 12,      // Cards
xl: 16,      // Modals, sheets
full: 9999,  // Pills, circles
```

---

## motion.ts - Animation Timing

```typescript
instant: 0,    // No animation
fast: 150,     // Quick feedback
normal: 300,   // Standard transitions
slow: 500,     // Complex animations

spring: {      // Spring physics
  damping: 20,
  stiffness: 300,
}
```

---

## Components

### VoiceStateIndicator

Shows the current voice session state with a colored dot and label.

```typescript
// Props
interface VoiceStateIndicatorProps {
  state: VoiceSessionState;  // Current state
}

// Usage
<VoiceStateIndicator state="listening" />
// Shows: ● LISTENING (green)
```

**Visual**:
- 8x8px colored circle indicating state
- Uppercase label (13px, 1px letter-spacing)
- Used in AssistantSheet and AssistantHomeScreen

---

### TranscriptView

Displays the conversation transcript with streaming text support.

```typescript
interface TranscriptViewProps {
  transcript: string;       // Final confirmed text
  partialTranscript: string; // Live streaming text
  isActive: boolean;         // Currently listening
}

// Usage
<TranscriptView 
  transcript="Hello world"
  partialTranscript="Hello"
  isActive={true}
/>
```

**Features**:
- Shows final transcript in white (primary)
- Shows partial transcript in gray with blinking cursor
- Shows placeholder when empty
- Monospace font for technical feel

---

### MicButton

Circular microphone button that changes appearance based on voice state.

```typescript
interface MicButtonProps {
  state: VoiceSessionState;
  onPress: () => void;      // Start listening
  onCancel: () => void;     // Stop/cancel
}
```

**State Styling**:
| State | Background | Icon |
|-------|-----------|------|
| idle | #1C1C1F | White |
| arming | #FFB800 | Black |
| listening | #00FF88 | Black |
| thinking | #00D4FF | Black |
| speaking | #FF6B00 | White |
| confirming | #FFB800 | Black |
| executing | #00D4FF | Black |
| interrupted | #FF2D55 | White |
| failed | #FF2D55 | White |

---

### ConfirmationCard

Card component for confirming risky actions.

```typescript
interface ConfirmationCardProps {
  title: string;                    // Action title
  description: string;              // What will happen
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  onConfirm: () => void;            // User approved
  onCancel: () => void;            // User denied
}
```

**Features**:
- Colored border based on risk level
- Risk badge with level indicator
- Cancel (gray) and Confirm (risk color) buttons

---

### CapabilityWarning

Banner for when a feature is unavailable.

```typescript
interface CapabilityWarningProps {
  feature: string;      // Feature name
  reason: string;       // Why unavailable
  onEnable?: () => void; // Action to enable
}
```

**Usage**:
```tsx
<CapabilityWarning
  feature="Wake Word"
  reason="Not available in current build"
  onEnable={() => {}}
/>
```

---

### ModelBadge

Shows the current AI model being used.

```typescript
interface ModelBadgeProps {
  name: string;       // Model name (e.g., "Llama 2 7B")
  provider: string;    // Provider (e.g., "Ollama")
  isLocal: boolean;   // Local or cloud
}
```

---

### AssistantSheet

The main assistant bottom sheet component.

```typescript
interface AssistantSheetProps {
  isOpen: boolean;
  voiceState: VoiceSessionState;
  transcript: string;
  partialTranscript: string;
  onMicPress: () => void;
  onCancel: () => void;
}
```

**Features**:
- Slides up from bottom
- VoiceStateIndicator at top
- TranscriptView in center
- MicButton at bottom
- Uses backgroundElevated color

---

## Theme Provider

### useTheme Hook

```typescript
import { useTheme } from '@private-jarvis/ui';

function MyComponent() {
  const theme = useTheme();
  
  return (
    <View style={{ backgroundColor: theme.colors.background }}>
      <Text style={{ color: theme.colors.textPrimary }}>
        Hello
      </Text>
    </View>
  );
}
```

The theme includes:
- `theme.colors` - All color tokens
- `theme.typography` - All typography tokens
- `theme.spacing` - All spacing tokens
- `theme.radii` - All radius tokens
- `theme.elevation` - All shadow tokens
- `theme.motion` - All animation tokens

---

## Usage in Screens

### Example: AssistantHomeScreen

```typescript
import { useTheme, VoiceStateIndicator, MicButton } from '@private-jarvis/ui';

export function AssistantHomeScreen({ voiceState, onMicPress }) {
  const theme = useTheme();
  
  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background }}>
      <VoiceStateIndicator state={voiceState} />
      
      <View style={{ padding: theme.spacing.lg }}>
        <Text style={{ color: theme.colors.textPrimary }}>
          Tap the mic and speak
        </Text>
      </View>
      
      <MicButton 
        state={voiceState} 
        onPress={onMicPress} 
      />
    </SafeAreaView>
  );
}
```

---

## Creating New Components

### Template

```typescript
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme';

interface MyComponentProps {
  // Props here
}

export const MyComponent: React.FC<MyComponentProps> = (props) => {
  const theme = useTheme();
  
  return (
    <View style={styles.container}>
      <Text style={{ color: theme.colors.textPrimary }}>
        Content
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // Use theme values
  },
});
```

---

## Notes

- All colors use strict `as const` for type safety
- Text colors follow 3-level hierarchy (primary/secondary/tertiary)
- Voice states use distinct colors for instant recognition
- Risk states escalate from green → yellow → orange → red
- The design intentionally avoids generic "AI purple" gradients
