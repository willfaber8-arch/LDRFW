export type AccentColor = "amber" | "ember" | "moss" | "dusk";

type AccentTheme = {
  bg: string;
  text: string;
  ring: string;
  dot: string;
  chipBg: string;
  chipText: string;
};

export const ACCENT_THEMES: Record<AccentColor, AccentTheme> = {
  amber: {
    bg: "bg-amber-500",
    text: "text-amber-800",
    ring: "ring-amber-400",
    dot: "bg-amber-500",
    chipBg: "bg-amber-100",
    chipText: "text-amber-800",
  },
  ember: {
    bg: "bg-ember-500",
    text: "text-ember-600",
    ring: "ring-ember-400",
    dot: "bg-ember-500",
    chipBg: "bg-orange-100",
    chipText: "text-ember-600",
  },
  moss: {
    bg: "bg-moss-500",
    text: "text-moss-500",
    ring: "ring-moss-400",
    dot: "bg-moss-500",
    chipBg: "bg-green-100",
    chipText: "text-moss-500",
  },
  dusk: {
    bg: "bg-dusk-500",
    text: "text-dusk-500",
    ring: "ring-dusk-400",
    dot: "bg-dusk-500",
    chipBg: "bg-purple-100",
    chipText: "text-dusk-500",
  },
};

export function accentTheme(color: string | null | undefined): AccentTheme {
  return ACCENT_THEMES[(color as AccentColor) ?? "amber"] ?? ACCENT_THEMES.amber;
}

export const ACCENT_OPTIONS: { value: AccentColor; label: string }[] = [
  { value: "amber", label: "Amber" },
  { value: "ember", label: "Ember" },
  { value: "moss", label: "Moss" },
  { value: "dusk", label: "Dusk" },
];

export const MOOD_TAGS: { value: string; emoji: string; label: string }[] = [
  { value: "grateful", emoji: "🌻", label: "Grateful" },
  { value: "missing", emoji: "🌙", label: "Missing you" },
  { value: "happy", emoji: "☀️", label: "Happy" },
  { value: "tired", emoji: "🍂", label: "Tired" },
  { value: "excited", emoji: "✨", label: "Excited" },
  { value: "hard", emoji: "🌧️", label: "Hard day" },
];
