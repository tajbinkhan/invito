// Time zones offered in the event form: Bangladesh first, then places where
// many Bangladeshi families live. Any valid IANA zone passes validation, so an
// event saved with another zone keeps it (timeZoneOptions adds it).
const commonTimeZones = [
	{ value: "Asia/Dhaka", label: "Bangladesh (Asia/Dhaka)" },
	{ value: "Asia/Kolkata", label: "India (Asia/Kolkata)" },
	{ value: "Asia/Dubai", label: "United Arab Emirates (Asia/Dubai)" },
	{ value: "Asia/Riyadh", label: "Saudi Arabia (Asia/Riyadh)" },
	{ value: "Asia/Qatar", label: "Qatar (Asia/Qatar)" },
	{ value: "Asia/Kuwait", label: "Kuwait (Asia/Kuwait)" },
	{ value: "Asia/Singapore", label: "Singapore (Asia/Singapore)" },
	{ value: "Asia/Kuala_Lumpur", label: "Malaysia (Asia/Kuala_Lumpur)" },
	{ value: "Asia/Tokyo", label: "Japan (Asia/Tokyo)" },
	{ value: "Europe/London", label: "United Kingdom (Europe/London)" },
	{ value: "Europe/Rome", label: "Italy (Europe/Rome)" },
	{ value: "Europe/Berlin", label: "Germany (Europe/Berlin)" },
	{ value: "America/New_York", label: "US Eastern (America/New_York)" },
	{ value: "America/Chicago", label: "US Central (America/Chicago)" },
	{ value: "America/Los_Angeles", label: "US Pacific (America/Los_Angeles)" },
	{ value: "America/Toronto", label: "Canada Eastern (America/Toronto)" },
	{ value: "Australia/Sydney", label: "Australia Eastern (Australia/Sydney)" }
];

export function timeZoneOptions(current: string | undefined): { value: string; label: string }[] {
	if (!current || commonTimeZones.some(zone => zone.value === current)) return commonTimeZones;
	return [{ value: current, label: current }, ...commonTimeZones];
}
