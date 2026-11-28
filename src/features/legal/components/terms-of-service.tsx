import Link from "next/link";

import {
	ContactEmailLink,
	LegalList,
	LegalPage,
	LegalSection,
	legalLinkClass
} from "@/features/legal/components/legal-page";
import { legalDetails } from "@/features/legal/utils/legal-details";

export function TermsOfService() {
	const { operatorName, governingCountry } = legalDetails;

	return (
		<LegalPage
			title="Terms of service"
			intro={
				<>
					These terms are an agreement between you and {operatorName}, which runs Invito. By
					creating an account or using Invito as a host, you accept them. Guests who open an
					invitation agree to the acceptable use rules below.
				</>
			}
		>
			<LegalSection id="service" title="What Invito does">
				<p>
					Invito lets a host make an invitation card for a wedding, walima, holud, engagement,
					anniversary, birthday or other event, send each guest a personal invitation link, and see
					each guest&apos;s RSVP in one list. Guests open their link in a browser and answer without
					an account.
				</p>
				<p>
					Invito does not send invitations for you. You send each link yourself, on WhatsApp or any
					other way you choose.
				</p>
			</LegalSection>

			<LegalSection id="account" title="Your account">
				<LegalList>
					<li>
						You must be old enough to make a binding agreement under the laws of {governingCountry}.
					</li>
					<li>Give your real name and an email address you can read.</li>
					<li>
						Keep your password and sign-in links to yourself. You are responsible for what happens
						in your account.
					</li>
					<li>If you think someone else has got into your account, tell us straight away.</li>
				</LegalList>
			</LegalSection>

			<LegalSection id="guest-data" title="The guests you invite and the data you enter">
				<p>
					You decide who to invite and what to enter about them. When you add a guest, you are
					responsible for that choice. In particular you agree to:
				</p>
				<LegalList>
					<li>
						Add only people you mean to invite, and use their name and phone number only to invite
						them to your event.
					</li>
					<li>Have the right to share any personal details you put on a card or guest list.</li>
					<li>
						Send each invitation link only to the guest it belongs to. Anyone with a link can open
						that invitation and RSVP as that guest.
					</li>
					<li>
						Remove a guest&apos;s details when they ask you to, and point guests who ask about their
						data to the{" "}
						<Link href="/privacy" className={legalLinkClass}>
							privacy policy
						</Link>
						.
					</li>
					<li>
						Take responsibility for the messages you send guests on WhatsApp or anywhere else.
					</li>
				</LegalList>
			</LegalSection>

			<LegalSection id="content" title="Your content and our designs">
				<p>
					You own the text you put on your cards. You let us store it and show it to you and to the
					guests you send links to, only so Invito can work. The card designs belong to{" "}
					{operatorName}. You may use the cards you make with them for your own events.
				</p>
			</LegalSection>

			<LegalSection id="acceptable-use" title="Acceptable use">
				<p>Hosts and guests must not use Invito to:</p>
				<LegalList>
					<li>Send links to people who did not expect them, or send spam.</li>
					<li>Post content that is unlawful, hateful, threatening or harassing.</li>
					<li>Pretend to be someone else, or invite people to an event that is not real.</li>
					<li>
						Guess invitation codes, open invitations meant for someone else on purpose, or get into
						another host&apos;s account.
					</li>
					<li>Overload, scrape or attack the service, or create accounts with scripts or bots.</li>
					<li>Break any law that applies to you.</li>
				</LegalList>
			</LegalSection>

			<LegalSection id="no-warranty" title="No warranty">
				<p>
					We provide Invito as it is and as available. We do not promise that it will always work,
					that it will be free of errors, or that any guest will open or answer an invitation. Keep
					your own copy of any guest list you rely on, which you can get with the CSV export.
				</p>
				<p>
					As far as the laws of {governingCountry} allow, {operatorName} is not liable for indirect
					losses, such as a missed RSVP, a guest who does not come, or costs you plan around RSVP
					numbers. Nothing in these terms limits rights that the laws of {governingCountry} do not
					let us limit.
				</p>
			</LegalSection>

			<LegalSection id="termination" title="Ending your use">
				<p>
					You can stop using Invito at any time and delete your account from your{" "}
					<Link href="/account" className={legalLinkClass}>
						account settings
					</Link>
					. That deletes your events, guests and RSVPs, and their invitation links stop working.
				</p>
				<p>
					We can suspend or close an account that breaks these terms. Where we can, we will tell you
					by email first. When an account closes, its invitation links stop working.
				</p>
			</LegalSection>

			<LegalSection id="changes" title="Changes to these terms">
				<p>
					When we change these terms, we update the date at the top of this page. If you keep using
					Invito after a change, you accept the new terms. If you do not accept them, stop using
					Invito and delete your account.
				</p>
			</LegalSection>

			<LegalSection id="governing-law" title="Governing law">
				<p>
					The laws of {governingCountry} govern these terms. All applicable laws of{" "}
					{governingCountry} apply to your use of Invito, and only the courts of {governingCountry}{" "}
					decide any dispute about these terms or the service.
				</p>
			</LegalSection>

			<LegalSection id="contact" title="Contact">
				<p>
					Send questions about these terms to <ContactEmailLink />.
				</p>
			</LegalSection>
		</LegalPage>
	);
}
