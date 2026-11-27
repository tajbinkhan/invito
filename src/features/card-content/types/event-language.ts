export const eventLanguages = ["bn", "en"] as const;

/** The language a card's text is written in. */
export type EventLanguage = (typeof eventLanguages)[number];
