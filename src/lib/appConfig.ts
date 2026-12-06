export const themes = {
  "paper-light": "Paper Light",
  "terminal-dark": "Terminal Dark",
  "tactile-pop": "Tactile Pop",
  "editorial-warm": "Editorial Warm",
  "midnight-indigo": "Midnight Indigo",
} as const;

export type Theme = keyof typeof themes;

export const APP_CONFIG = {
  APP_ID: "91",
  APP_SLUG: "stylequiz",
  APP_NAME: "Communication & Vibe Style Quiz",
  APP_SHORT_NAME: "StyleQuiz",
  APP_TAGLINE: "Take a 12-question communication style quiz, get a shareable archetype card, and compare with a partner via link.",
  CATEGORY: "lifestyle",
  DEFAULT_THEME: "editorial-warm" as Theme,
};
