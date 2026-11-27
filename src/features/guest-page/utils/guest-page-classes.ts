// Classes that colour the shadcn components on the guest page from the
// event's design. Each design sets its palette as --gp-* custom properties in
// guest-page.css (ADR 0006). These classes read them, passed through the
// components' className, so the components keep their own variants and no
// stylesheet restyles them from outside. The dark: entries stop the app's dark
// theme from replacing the design's colours.

/** A filled button in the design's accent colour, for the main action. */
export const accentButtonClass =
	"bg-(--gp-accent) bg-clip-border text-(--gp-on-accent) hover:bg-(--gp-accent) hover:opacity-90";

/** For the outline button variant. It draws a line on the page colour. */
export const outlineButtonClass =
	"border-(--gp-line) bg-transparent text-(--gp-ink) hover:border-(--gp-line) hover:bg-(--gp-surface) hover:text-(--gp-ink) dark:bg-transparent dark:hover:bg-(--gp-surface)";

/** For the ghost or default button variant. It fills softly on the page colour. */
export const surfaceButtonClass =
	"bg-(--gp-surface) bg-clip-border text-(--gp-ink) hover:bg-(--gp-line) hover:text-(--gp-ink) dark:hover:bg-(--gp-line)";

/** The ghost button that opens and closes the panel. */
export const handleButtonClass =
	"bg-transparent hover:bg-(--gp-surface) aria-expanded:bg-transparent aria-expanded:hover:bg-(--gp-surface) dark:hover:bg-(--gp-surface)";

/** The invisible ghost button over the card that closes the panel. */
export const scrimButtonClass =
	"cursor-default bg-transparent hover:bg-transparent dark:hover:bg-transparent";

/** The ghost button that covers the envelope drawing, which shows through it. */
export const envelopeButtonClass =
	"absolute inset-0 z-20 size-full cursor-pointer rounded-sm bg-transparent p-0 hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-(--gp-accent) disabled:opacity-100 dark:hover:bg-transparent";

/** The link button that skips the envelope. */
export const envelopeSkipClass = "text-(--gp-muted) hover:text-(--gp-ink)";

/** The outline badge that marks the host's preview. */
export const badgeClass = "border-(--gp-line) text-(--gp-ink)";

export const tabsListClass = "bg-(--gp-surface)";

export const tabClass =
	"text-(--gp-muted) hover:text-(--gp-muted) data-active:bg-(--gp-accent) data-active:text-(--gp-on-accent) dark:text-(--gp-muted) dark:hover:text-(--gp-muted) dark:data-active:bg-(--gp-accent) dark:data-active:text-(--gp-on-accent)";

/** An RSVP answer card (FieldLabel). It sits on the page surface and takes the accent when picked. */
export const choiceCardClass =
	"border-(--gp-line) bg-(--gp-surface) text-(--gp-ink) has-data-checked:border-(--gp-accent) has-data-checked:bg-(--gp-surface) has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-(--gp-surface)";

/** An RSVP answer's radio. */
export const choiceRadioClass =
	"bg-(--gp-line) data-checked:bg-(--gp-accent) dark:data-checked:bg-(--gp-accent) [&_[data-slot=radio-group-indicator]_span]:bg-(--gp-on-accent)";

export const skeletonClass = "bg-(--gp-surface)";
