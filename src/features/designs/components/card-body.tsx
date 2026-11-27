import type { CardContent, CardHonorees } from "@/features/card-content/types/card-content";

import { Divider } from "./ornaments";

function Honorees({ honorees, and }: { honorees: CardHonorees; and: string }) {
	switch (honorees.kind) {
		case "couple":
			return (
				<div>
					<p className="ic-name">{honorees.first.name}</p>
					{honorees.first.parents ? <p className="ic-parents">{honorees.first.parents}</p> : null}
					<p className="ic-and">{and}</p>
					<p className="ic-name">{honorees.second.name}</p>
					{honorees.second.parents ? <p className="ic-parents">{honorees.second.parents}</p> : null}
				</div>
			);
		case "pair":
			return (
				<div>
					<p className="ic-name">{honorees.first}</p>
					<p className="ic-and">{and}</p>
					<p className="ic-name">{honorees.second}</p>
					{honorees.milestone ? <p className="ic-milestone">{honorees.milestone}</p> : null}
				</div>
			);
		case "person":
			return (
				<div>
					<p className="ic-name">{honorees.name}</p>
					{honorees.milestone ? <p className="ic-milestone">{honorees.milestone}</p> : null}
				</div>
			);
		case "none":
			return null;
	}
}

/** The card's text, laid out the same way in every design. */
export function CardBody({ content }: { content: CardContent }) {
	const { labels, bismillah } = content;
	return (
		<>
			{bismillah ? (
				<div>
					<p className="ic-bismillah" lang="ar" dir="rtl">
						{bismillah.text}
					</p>
				</div>
			) : null}
			{bismillah?.verse ? (
				<div>
					<p className="ic-verse-arabic" lang="ar" dir="rtl">
						{bismillah.verse.arabic}
					</p>
					<p className="ic-verse-translation">{bismillah.verse.translation}</p>
					<p className="ic-verse-reference">{bismillah.verse.reference}</p>
				</div>
			) : null}
			<div>
				<Divider />
			</div>
			<h2 className="ic-title">{content.title}</h2>
			<p className="ic-greeting">{content.greeting}</p>
			<Honorees honorees={content.honorees} and={labels.and} />
			<div className="ic-event">
				<div>
					<span className="ic-event-label">{labels.date}</span>
					<span className="ic-event-value">{content.dateLabel}</span>
					{content.bengaliDate ? <span className="ic-event-sub">{content.bengaliDate}</span> : null}
				</div>
				<div>
					<span className="ic-event-label">{labels.time}</span>
					<span className="ic-event-value">{content.timeLabel}</span>
				</div>
				<div className="ic-event-full">
					<span className="ic-event-label">{labels.venue}</span>
					<span className="ic-event-value">{content.venueName}</span>
					{content.address ? <span className="ic-event-sub">{content.address}</span> : null}
				</div>
			</div>
			{content.note ? (
				<div className="ic-note">
					<p className="ic-note-label">{labels.note}</p>
					<p className="ic-note-text">{content.note}</p>
				</div>
			) : null}
			{content.inviters.length > 0 ? (
				<div>
					<p className="ic-sign-label">{labels.closing}</p>
					<div className="ic-sign-list">
						{content.inviters.map((entry, index) => (
							<div key={index}>
								<p className="ic-sign-name">{entry.name}</p>
								{entry.relation || entry.phone ? (
									<p className="ic-sign-detail">
										{[entry.relation, entry.phone ? `${labels.contact}: ${entry.phone}` : ""]
											.filter(Boolean)
											.join("  ·  ")}
									</p>
								) : null}
							</div>
						))}
					</div>
				</div>
			) : null}
		</>
	);
}
