// Classes that colour the shadcn components on the guest page from the
// event's design. Each design sets its palette as --gp-* custom properties in
// guest-page.css (ADR 0006); inside the bottom panel the same names hold the
// panel's own ink and lines. These classes read them, passed through the
// components' className, so the components keep their own variants and no
// stylesheet restyles them from outside. The dark: entries stop the app's dark
// theme from replacing the design's colours.

const pill = "h-12 rounded-full px-4 text-body font-semibold";

/** A filled button in the design's button colour, for the main action. */
export const accentButtonClass = `${pill} bg-(--gp-accent) bg-clip-border text-(--gp-on-accent) hover:bg-(--gp-accent) hover:opacity-90 dark:hover:bg-(--gp-accent)`;

/** For the outline button variant: a line in the button colour on the panel. */
export const outlineButtonClass = `${pill} border-(--gp-accent) bg-transparent text-(--gp-ink) hover:border-(--gp-accent) hover:bg-(--gp-surface) hover:text-(--gp-ink) aria-expanded:bg-transparent dark:bg-transparent dark:hover:bg-(--gp-surface)`;

/** For the ghost or default button variant. It fills softly on the panel. */
export const surfaceButtonClass = `${pill} bg-(--gp-surface) bg-clip-border text-(--gp-ink) hover:bg-(--gp-line) hover:text-(--gp-ink) dark:hover:bg-(--gp-line)`;

/** The quiet text button, such as Cancel answer. */
export const textButtonClass =
	"h-11 text-(--gp-ink) underline underline-offset-3 hover:text-(--gp-ink) hover:opacity-80";

/** The ghost button that covers the envelope drawing, which shows through it. */
export const envelopeButtonClass =
	"absolute inset-0 z-20 size-full cursor-pointer rounded-sm bg-transparent p-0 hover:bg-transparent focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-(--gp-ink) disabled:opacity-100 dark:hover:bg-transparent";

/** The pill button that skips the envelope. */
export const envelopeSkipClass =
	"h-11 rounded-full border border-(--gp-line) px-4.5 text-(--gp-ink) no-underline hover:bg-(--gp-surface) hover:text-(--gp-ink) hover:no-underline";

/** The ghost button that covers the card and opens it full screen. */
export const cardOpenClass =
	"absolute inset-0 z-10 size-full cursor-zoom-in rounded-sm bg-transparent p-0 hover:bg-transparent focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-(--gp-ink) dark:hover:bg-transparent";

/** The round expand mark in the card's corner, inside cardOpenClass. */
export const cardOpenMarkClass =
	"absolute right-2.5 bottom-2.5 flex size-9 items-center justify-center rounded-full border border-(--gp-line) bg-(--gp-bg) text-(--gp-ink) shadow-md";

/**
 * The round Zoom and Close buttons on the full-screen card. They float over
 * the card, so they are solid in the design's background colour.
 */
export const viewerButtonClass =
	"size-12 rounded-full border border-(--gp-line) bg-(--gp-bg) text-(--gp-ink) shadow-lg hover:bg-(--gp-bg) hover:text-(--gp-ink) hover:opacity-90 dark:bg-(--gp-bg) dark:hover:bg-(--gp-bg)";

/** The outline badge that marks the host's preview. */
export const badgeClass = "border-(--gp-ink) font-bold text-(--gp-ink)";

export const tabsListClass = "h-11 gap-1.5 bg-transparent p-0";

export const tabClass =
	"h-11 text-body text-(--gp-muted) hover:text-(--gp-ink) data-active:bg-(--gp-surface) data-active:text-(--gp-ink) data-active:shadow-none dark:text-(--gp-muted) dark:hover:text-(--gp-ink) dark:data-active:bg-(--gp-surface) dark:data-active:text-(--gp-ink)";

/** An RSVP answer card (FieldLabel). It sits on the panel and takes the button colour when picked. */
export const choiceCardClass =
	"rounded-2xl border-[1.5px] border-(--gp-muted) bg-transparent text-body font-semibold text-(--gp-ink) has-data-checked:border-(--gp-accent) has-data-checked:bg-(--gp-surface) has-data-checked:ring-0 has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:border-(--gp-accent) *:data-[slot=field]:min-h-14 *:data-[slot=field]:py-3";

/** An RSVP answer's radio. */
export const choiceRadioClass =
	"size-5 border-(--gp-muted) bg-transparent data-checked:border-(--gp-accent) data-checked:bg-transparent dark:data-checked:bg-transparent [&_[data-slot=radio-group-indicator]_span]:size-2.5 [&_[data-slot=radio-group-indicator]_span]:bg-(--gp-accent)";

/** The party size buttons, round inside the stepper's pill. */
export const stepperButtonClass =
	"size-11 rounded-full border-0 bg-(--gp-surface) text-(--gp-ink) hover:bg-(--gp-line) hover:text-(--gp-ink) dark:bg-(--gp-surface) dark:hover:bg-(--gp-line)";

export const skeletonClass = "bg-(--gp-surface)";
