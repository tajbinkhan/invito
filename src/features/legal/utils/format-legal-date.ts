const legalDateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

/** An ISO date such as "2026-11-28" as "28 November 2026", the same on every server. */
export function formatLegalDate(isoDate: string): string {
	return legalDateFormat.format(new Date(`${isoDate}T00:00:00Z`));
}
