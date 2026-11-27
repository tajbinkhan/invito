import type { CardLabels, CardVerse } from "@/features/card-content/types/card-content";
import type { EventLanguage } from "@/features/card-content/types/event-language";

/** The Bismillah line of the Bismillah block, the same in both languages. */
export const bismillahText = "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ";

const marriageVerseArabic =
	"وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً";

/** Ar-Rum 30:21, printed under the Bismillah on events that celebrate a marriage. */
export const marriageVerse: Record<EventLanguage, CardVerse> = {
	bn: {
		arabic: marriageVerseArabic,
		translation:
			"\"আর তাঁর নিদর্শনাবলির মধ্যে একটি হলো, তিনি তোমাদের মধ্য থেকেই তোমাদের জন্য জীবনসঙ্গী সৃষ্টি করেছেন, যেন তোমরা তাদের কাছে প্রশান্তি পাও, এবং তিনি তোমাদের মাঝে ভালোবাসা ও দয়া দিয়েছেন।\"",
		reference: "সূরা আর-রূম, আয়াত ২১"
	},
	en: {
		arabic: marriageVerseArabic,
		translation:
			"\"And among His signs is that He created for you spouses from among yourselves, that you may find peace in them, and He placed between you love and mercy.\"",
		reference: "Surah Ar-Rum, verse 21"
	}
};

export const cardLabels: Record<EventLanguage, CardLabels> = {
	bn: {
		date: "তারিখ",
		time: "সময়",
		venue: "স্থান",
		note: "বিশেষ অনুরোধ",
		closing: "বিনীত",
		contact: "যোগাযোগ",
		and: "ও"
	},
	en: {
		date: "Date",
		time: "Time",
		venue: "Venue",
		note: "A kind request",
		closing: "With warm regards",
		contact: "Contact",
		and: "&"
	}
};

export const milestoneWords: Record<EventLanguage, { anniversary: string; birthday: string }> = {
	bn: { anniversary: "বিবাহবার্ষিকী", birthday: "জন্মদিন" },
	en: { anniversary: "wedding anniversary", birthday: "birthday" }
};
