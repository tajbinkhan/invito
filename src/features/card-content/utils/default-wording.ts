import type { EventLanguage } from "@/features/card-content/types/event-language";
import type { EventType } from "@/features/card-content/types/event-type";

export type Wording = { title: string; greeting: string };

// The first line of a greeting is the salutation, the second the invitation.
// Hosts edit both in the event form; these are only the starting text.
const wording: Record<EventType, Record<EventLanguage, Wording>> = {
	wedding: {
		bn: {
			title: "শুভ বিবাহের দাওয়াত",
			greeting:
				"জনাব/জনাবা, আসসালামু আলাইকুম ওয়া রাহমাতুল্লাহ।\nমহান আল্লাহ তায়ালার অশেষ রহমতে আয়োজিত শুভ বিবাহ অনুষ্ঠানে আপনাকে সপরিবারে সবিনয় আমন্ত্রণ জানাচ্ছি।"
		},
		en: {
			title: "Wedding Invitation",
			greeting:
				"Assalamu alaikum.\nBy the grace of Almighty Allah, we warmly invite you and your family to the wedding ceremony."
		}
	},
	walima: {
		bn: {
			title: "ওয়ালিমার দাওয়াত",
			greeting:
				"জনাব/জনাবা, আসসালামু আলাইকুম ওয়া রাহমাতুল্লাহ।\nমহান আল্লাহ তায়ালার অশেষ রহমতে শুভ বিবাহ উপলক্ষে আয়োজিত ওয়ালিমা অনুষ্ঠানে আপনাকে সপরিবারে সবিনয় আমন্ত্রণ জানাচ্ছি।"
		},
		en: {
			title: "Walima Invitation",
			greeting:
				"Assalamu alaikum.\nBy the grace of Almighty Allah, we warmly invite you and your family to the walima held on the occasion of the wedding."
		}
	},
	holud: {
		bn: {
			title: "গায়ে হলুদের দাওয়াত",
			greeting:
				"জনাব/জনাবা, আসসালামু আলাইকুম।\nশুভ বিবাহ উপলক্ষে আয়োজিত গায়ে হলুদ অনুষ্ঠানে আপনাকে সপরিবারে সবিনয় আমন্ত্রণ জানাচ্ছি।"
		},
		en: {
			title: "Gaye Holud Invitation",
			greeting:
				"Assalamu alaikum.\nWe warmly invite you and your family to the gaye holud held on the occasion of the wedding."
		}
	},
	engagement: {
		bn: {
			title: "বাগদানের নিমন্ত্রণ",
			greeting:
				"জনাব/জনাবা, শুভেচ্ছা নেবেন।\nআমাদের পরিবারের বাগদান অনুষ্ঠানে আপনাকে সপরিবারে সবিনয় আমন্ত্রণ জানাচ্ছি।"
		},
		en: {
			title: "Engagement Invitation",
			greeting: "With joy in our hearts,\nwe invite you and your family to the engagement ceremony."
		}
	},
	anniversary: {
		bn: {
			title: "বিবাহবার্ষিকীর নিমন্ত্রণ",
			greeting:
				"প্রিয়জন, শুভেচ্ছা নেবেন।\nআমাদের বিবাহবার্ষিকীর আনন্দের দিনে আপনাকে সপরিবারে আমন্ত্রণ জানাচ্ছি।"
		},
		en: {
			title: "Anniversary Celebration",
			greeting: "Dear friends and family,\nplease join us as we celebrate our wedding anniversary."
		}
	},
	birthday: {
		bn: {
			title: "জন্মদিনের নিমন্ত্রণ",
			greeting:
				"প্রিয়জন, শুভেচ্ছা নেবেন।\nজন্মদিনের আনন্দ আয়োজনে আপনাকে সপরিবারে আমন্ত্রণ জানাচ্ছি।"
		},
		en: {
			title: "Birthday Celebration",
			greeting: "Dear friends and family,\nplease join us for a birthday celebration."
		}
	},
	other: {
		bn: {
			title: "নিমন্ত্রণ",
			greeting: "প্রিয়জন, শুভেচ্ছা নেবেন।\nআমাদের আয়োজনে আপনাকে সপরিবারে সবিনয় আমন্ত্রণ জানাচ্ছি।"
		},
		en: {
			title: "You're Invited",
			greeting: "Dear friends and family,\nwe warmly invite you and your family to join us."
		}
	}
};

/** The title and greeting an event form starts with. */
export function defaultWording(eventType: EventType, language: EventLanguage): Wording {
	return wording[eventType][language];
}

const bismillahByDefault: ReadonlySet<EventType> = new Set(["wedding", "walima", "holud"]);

/** Whether the Bismillah block starts switched on. */
export function defaultBismillah(eventType: EventType): boolean {
	return bismillahByDefault.has(eventType);
}
