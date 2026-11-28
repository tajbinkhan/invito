// The legal facts the privacy policy and terms of service print. The pages read
// every one of these values from here, so this file is the only place to edit.

export type LegalDetails = {
	/** The person or company that runs Invito and is party to the terms. */
	operatorName: string;
	/** Where hosts and guests send privacy questions and removal requests. */
	contactEmail: string;
	/** The country whose laws govern the terms. */
	governingCountry: string;
	/** The date both pages last changed, as an ISO date (YYYY-MM-DD). */
	lastUpdated: string;
};

// PLACEHOLDERS: replace every value below with the real details before launch.
// The pages go live with whatever is here.
export const legalDetails: LegalDetails = {
	operatorName: "[Operator legal name]",
	contactEmail: "privacy@example.com",
	governingCountry: "[Governing country]",
	lastUpdated: "2026-11-28"
};
