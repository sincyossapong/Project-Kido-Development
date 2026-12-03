import React from "react";
import {
  BookOpen,
  Calculator,
  Compass,
  FlaskConical,
  Sparkles,
} from "lucide-react";

export function SubjectIcon({
  icon,
  size = 18,
}: {
  icon: string;
  size?: number;
}) {
  switch (icon) {
    case "calculator":
      return <Calculator size={size} />;
    case "flask":
      return <FlaskConical size={size} />;
    case "book-open":
      return <BookOpen size={size} />;
    case "compass":
      return <Compass size={size} />;
    default:
      return <Sparkles size={size} />;
  }
}

export function getSubjectColors(colorToken: string): {
  accent: string;
  soft: string;
} {
  return {
    accent: `var(--${colorToken}, var(--brand-primary))`,
    soft: `var(--${colorToken}-soft, var(--brand-primary-soft))`,
  };
}
