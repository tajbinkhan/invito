// Timings of the envelope opening (spec #1, from the prototype). The flap,
// the rise and the drop are CSS transitions in envelope.css; keep the rise
// numbers here in step with the `.gp-envelope-card` rule there.

/** The card starts rising out of the envelope this long after the tap. */
export const riseDelayMs = 380;
export const riseMs = 650;

/**
 * The card in the final layout takes over at about 70% of the rise, before
 * the rise stops, so the motion never pauses.
 */
export const handoffAtMs = riseDelayMs + Math.round(riseMs * 0.7);

/** The glide from the envelope into the full-screen card slot. */
export const glideMs = 680;

/** Ease-in-out: for something already on screen moving to another place. */
export const glideEasing = "cubic-bezier(0.45, 0, 0.2, 1)";
