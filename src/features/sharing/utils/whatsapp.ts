// WhatsApp click-to-chat links (wa.me). A number goes in as international
// digits with no "+"; the message goes in the text parameter.

const bengaliDigits = "০১২৩৪৫৬৭৮৯";

/** Bangladesh's country code. Numbers typed without a country code get it. */
const homeCountryCode = "880";

// E.164 numbers have at most 15 digits. Fewer than 8 can't be a real
// WhatsApp number, so the share picker opens instead.
const minDigits = 8;
const maxDigits = 15;

/**
 * A phone number as typed ("01711-223344", "+880 1711 223344", Bengali
 * digits) to the international digits wa.me takes ("8801711223344").
 * Numbers with no country code ("+" or "00") are taken as Bangladeshi.
 * Null when there is no usable number.
 */
export function toWhatsAppNumber(phone: string): string | null {
	const ascii = phone.replace(/[০-৯]/g, digit => String(bengaliDigits.indexOf(digit)));
	const trimmed = ascii.trim();
	const digits = trimmed.replace(/\D/g, "");

	let international: string;
	if (trimmed.startsWith("+")) {
		international = digits;
	} else if (digits.startsWith("00")) {
		international = digits.slice(2);
	} else if (digits.startsWith(homeCountryCode)) {
		international = digits;
	} else {
		international = homeCountryCode + digits.replace(/^0+/, "");
	}

	if (international.length < minDigits || international.length > maxDigits) return null;
	return international;
}

/**
 * The link the WhatsApp button opens: a chat with the guest's number and the
 * message filled in, or WhatsApp's share picker when there is no usable number.
 */
export function whatsAppShareUrl(phone: string, message: string): string {
	const number = toWhatsAppNumber(phone);
	const text = `text=${encodeURIComponent(message)}`;
	return number ? `https://wa.me/${number}?${text}` : `https://wa.me/?${text}`;
}
