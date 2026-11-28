/**
 * The digest Next.js adds to a server error, which matches the error in the
 * server logs. Null when the thrown value has none. Thrown values are not
 * always Error instances, so this checks the shape.
 */
export function errorDigest(error: unknown): string | null {
	if (typeof error !== "object" || error === null || !("digest" in error)) return null;
	const { digest } = error;
	return typeof digest === "string" && digest !== "" ? digest : null;
}
