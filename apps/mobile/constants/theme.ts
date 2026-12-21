/**
 * Design System - Theme Constants
 * Professional design tokens for English speaking app
 * Following 8pt grid system with mobile-first approach
 */

/**
 * Palette synced with the web app theme (apps/web/app/globals.css).
 * Web OKLCH tokens converted to sRGB hex for React Native.
 */
export const Colors = {
  // Primary palette - Sky blue (web --primary / --brand-primary)
  primary: "#0084D1", // sky-600
  primaryDark: "#006FBA",
  primaryLight: "#58B0EF",

  // Secondary palette - Brand orange (web --secondary / --brand-secondary)
  secondary: "#F07000", // orange-500
  secondaryDark: "#D25400",
  secondaryLight: "#FF8904", // orange-400

  // Accent - Brand navy (web --brand-heading)
  accent: "#073753",
  accentLight: "#4B87B1",

  // Neutrals (web --background / --surface-alt / --muted)
  background: "#F7FBFD",
  backgroundSecondary: "#EEF8FF", // surface-alt
  backgroundTertiary: "#F5F5F5", // muted

  // Dark mode (web .dark tokens)
  backgroundDark: "#03121D",
  backgroundDarkSecondary: "#0F1D28",

  // Text
  textPrimary: "#0A0A0A", // foreground
  textSecondary: "#4A5565", // muted-foreground
  textTertiary: "#7C8891",
  textInverse: "#FAFAFA", // primary-foreground

  // Borders
  border: "#E5E5E5",
  borderLight: "#F5F5F5",
  borderDark: "#CECECE",

  // Status colors
  success: "#00BC7D", // emerald
  error: "#E7000B", // destructive
  warning: "#FE9A00", // amber
  info: "#0084D1", // primary

  // Overlay
  overlay: "rgba(0, 0, 0, 0.5)",
  overlayLight: "rgba(0, 0, 0, 0.3)",

  // Brand tokens (web --brand-* / --surface-alt)
  brandHeading: "#073753",
  brandPrimary: "#0084D1",
  brandSecondary: "#F07000",
  surfaceAlt: "#EEF8FF",
  card: "#FBFDFE",

  // Gradients
  gradientPrimary: ["#0084D1", "#58B0EF"],
  gradientSecondary: ["#F07000", "#FF8904"],
  gradientAccent: ["#073753", "#0084D1"],
} as const;

export const Typography = {
  // Font families - Using system fonts for optimal performance
  fontFamily: {
    regular: "System",
    medium: "System",
    semiBold: "System",
    bold: "System",
  },

  // Font sizes - Based on design specs
  fontSize: {
    // Captions
    xs: 12,

    // Body
    sm: 14,
    base: 15,

    // Subheading
    md: 16,

    // Heading
    lg: 20,
    xl: 24,

    // Display
    "2xl": 28,
    "3xl": 32,
  },

  // Font weights
  fontWeight: {
    regular: "400" as const,
    medium: "500" as const,
    semiBold: "600" as const,
    bold: "700" as const,
  },

  // Line heights - For better readability
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
} as const;

export const Spacing = {
  // 8pt grid system
  xs: 4,
  sm: 8,
  md: 12,
  base: 16, // Horizontal padding
  lg: 20,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  "4xl": 48,
  "5xl": 64,

  // Semantic spacing
  gutterHorizontal: 16, // Horizontal padding from design spec
  contentMaxWidth: 390, // Max content width
} as const;

export const BorderRadius = {
  none: 0,
  sm: 10, // web --radius-sm (0.875rem - 4px)
  md: 12, // web --radius-md
  lg: 14, // web --radius-lg (0.875rem)
  xl: 18,
  "2xl": 24,
  full: 9999,
} as const;

export const Shadows = {
  // Subtle elevation for cards
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
} as const;

export const ComponentStyles = {
  // Button styles from spec
  button: {
    height: {
      primary: 48, // From spec
      secondary: 44,
      small: 36,
    },
    borderRadius: BorderRadius.lg, // 14px web radius token
    disabledOpacity: 0.4, // 40% from spec
  },

  // Card styles from spec
  card: {
    borderRadius: BorderRadius.lg, // 14px web radius token
    padding: Spacing.base,
    shadow: Shadows.sm,
  },

  // Input styles
  input: {
    height: 48,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    fontSize: Typography.fontSize.base,
  },
} as const;

export const Layout = {
  // Screen padding
  screenPadding: {
    horizontal: Spacing.gutterHorizontal,
    vertical: Spacing.lg,
  },

  // Container
  containerMaxWidth: Spacing.contentMaxWidth,

  // Grid
  gridBase: 8, // 8pt grid
} as const;

// Animation constants
export const Animation = {
  duration: {
    fast: 150,
    normal: 250,
    slow: 350,
  },
  easing: {
    default: "ease-in-out",
    accelerate: "ease-in",
    decelerate: "ease-out",
  },
} as const;

// Export theme object
export const Theme = {
  colors: Colors,
  typography: Typography,
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadows: Shadows,
  components: ComponentStyles,
  layout: Layout,
  animation: Animation,
} as const;

export default Theme;
