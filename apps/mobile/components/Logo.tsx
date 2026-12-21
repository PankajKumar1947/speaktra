import React from "react";
import { StyleProp } from "react-native";
import { Image, ImageStyle } from "expo-image";

import logoText from "../assets/images/logo-text.png";
import logoTextDark from "../assets/images/logo-text-dark.png";
import logoMark from "../assets/images/logo.png";

const WORDMARK_WIDTH = 839;
const WORDMARK_HEIGHT = 230;
const WORDMARK_ASPECT_RATIO = WORDMARK_HEIGHT / WORDMARK_WIDTH;

const MARK_WIDTH = 459;
const MARK_HEIGHT = 543;
const MARK_ASPECT_RATIO = MARK_HEIGHT / MARK_WIDTH;

export interface LogoProps {
  /** Rendered width in pixels. Height is derived from the logo aspect ratio. */
  width?: number;
  /**
   * "auto" uses the dark wordmark for light surfaces, "on-dark" always uses
   * the light wordmark for dark surfaces, and "mark" uses the square brand
   * icon (logo.png).
   */
  variant?: "auto" | "on-dark" | "mark";
  style?: StyleProp<ImageStyle>;
}

/**
 * Speaktra logo, matching the web app's Logo component.
 */
export default function Logo({
  width = 240,
  variant = "auto",
  style,
}: LogoProps) {
  const isMark = variant === "mark";

  const source = isMark
    ? logoMark
    : variant === "on-dark"
      ? logoTextDark
      : logoText;

  const aspectRatio = isMark ? MARK_ASPECT_RATIO : WORDMARK_ASPECT_RATIO;

  return (
    <Image
      source={source}
      style={[{ width, height: width * aspectRatio }, style]}
      contentFit="contain"
      accessibilityLabel="Speaktra"
    />
  );
}
