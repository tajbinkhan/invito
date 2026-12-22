import Link from "next/link";

import { signInLinkExpiresInMinutes } from "@/lib/auth/auth-paths";

import {
	ContactEmailLink,
	LegalList,
	LegalPage,
	LegalSection,
	legalLinkClass
} from "@/features/legal/components/legal-page";
import { legalDetails } from "@/features/legal/utils/legal-details";

export function PrivacyPolicy() {
	return (
		<LegalPage
			title="Privacy policy"
			intro={
				<>
					This policy says what Invito stores about hosts and guests, why it stores it, who else
					handles it and how to have it removed. {legalDetails.operatorName} runs Invito and is
					responsible for this data.
				</>
			}
		>
			<LegalSection id="host-data" title="What we store about hosts">
				<p>
					A host is anyone with an Invito account. When you create an account and use it, we store
					the following.
				</p>
				<LegalList>
					<li>Your name and email address, and whether you have verified the email address.</li>
					<li>
						Your password, if you sign up with email. We store a hash of it, never the password
						itself.
					</li>
					<li>
						If you sign in with Google, your Google account ID, your name, email address and profile
						picture link, and the sign-in tokens Google sends back.
					</li>
					<li>
						For each device you are signed in on, the session&apos;s IP address, the browser&apos;s
						user agent and when the session expires.
					</li>
					<li>
						The one-time codes behind the links in our emails. Sign-in link codes are stored as a
						hash and stop working after {signInLinkExpiresInMinutes} minutes.
					</li>
				</LegalList>
			</LegalSection>

			<LegalSection id="event-data" title="What hosts enter about events and guests">
				<p>
					Hosts type in the details of their events and the people they invite. For each event we
					store:
				</p>
				<LegalList>
					<li>
						The event type, card language and design, the title and greeting, the names of the
						people the event celebrates, the date, time zone, venue, address and map link, the note,
						the RSVP deadline, the seat limit, and the host&apos;s share message and reminder.
					</li>
					<li>
						The inviters printed on the card, each with an optional relation and phone number.
					</li>
					<li>
						Each guest&apos;s name, their phone number if the host adds one, their seat limit if it
						differs from the event&apos;s, their invitation code, when the host marked their link as
						sent, when the host last sent them a reminder and when the guest first opened it.
					</li>
					<li>Each RSVP, which says attending or not, the party size and when it was given.</li>
				</LegalList>
				<p>
					The host decides what to enter. We show it only to that host, and show each guest their
					own invitation.
				</p>
			</LegalSection>

			<LegalSection id="guest-data" title="What we store about guests">
				<p>
					Guests have no account and never sign in. Invito never emails, texts or messages a guest.
					The host sends each invitation link and reminder themselves.
				</p>
				<p>
					When a guest opens their invitation in a browser, we record the first time it opened, so
					the host can see who has seen it. Link previews in WhatsApp do not count as opening it.
					When the guest answers, we store their RSVP. The calendar file a guest downloads is made
					on the spot and is not stored.
				</p>
			</LegalSection>

			<LegalSection id="why" title="Why we use it">
				<p>We use this data to run Invito and for nothing else. That means:</p>
				<LegalList>
					<li>Signing hosts in and keeping them signed in.</li>
					<li>Showing each host their events, guest list and RSVP totals.</li>
					<li>Showing each guest their card, the event details and their RSVP.</li>
					<li>Sending the three emails Invito sends, which are listed below.</li>
				</LegalList>
				<p>
					We do not sell data, show ads or build profiles. Invito has no analytics, advertising or
					tracking scripts.
				</p>
			</LegalSection>

			<LegalSection id="invitation-links" title="Invitation links work like passwords">
				<p>
					Each invitation link ends in a random 22-character code. The code is the guest&apos;s only
					key, and nobody can guess it. Anyone who has the link can open that guest&apos;s
					invitation, see the guest&apos;s name, the card and the event details, and RSVP as that
					guest.
				</p>
				<p>
					If a guest forwards their link, the person who gets it has the same access. Hosts should
					send each link only to the guest it belongs to. If a link reaches the wrong person, the
					host can remove that guest, which stops the link working, and add them again with a new
					link.
				</p>
				<p>
					Invitation pages tell search engines not to list them, and they do not pass their address
					on to other sites you visit from them. A draft event&apos;s links do not work until the
					host publishes it.
				</p>
			</LegalSection>

			<LegalSection id="processors" title="Who else handles the data">
				<p>These companies handle data for us, and only to provide their service:</p>
				<LegalList>
					<li>Neon hosts the Postgres database that holds everything listed on this page.</li>
					<li>
						Vercel runs the app and serves every page. Like any web host, it keeps request logs with
						details such as the IP address and the page requested.
					</li>
					<li>
						Google handles sign-in when a host picks &quot;Sign in with Google&quot;. Google tells
						us your name, email address and profile picture link. Google&apos;s own privacy policy
						covers your Google account.
					</li>
					<li>
						Resend sends our three emails, which are the email verification link, the password reset
						link and the sign-in link. It receives your email address and the email&apos;s content.
						It does not send anything to guests.
					</li>
				</LegalList>
				<p>
					Some links open other services, and their own policies apply there. The WhatsApp button
					opens WhatsApp on the host&apos;s phone with the message and the guest&apos;s link, and
					WhatsApp may fetch the page to show a preview with the guest&apos;s name and the event
					title. The directions link opens Google Maps with the venue address. Invito sends nothing
					to WhatsApp or Google Maps itself.
				</p>
				<p>
					Our fonts come from our own server, not from Google Fonts. Neon and Vercel may store and
					process data outside {legalDetails.governingCountry}.
				</p>
			</LegalSection>

			<LegalSection id="cookies" title="Cookies">
				<p>
					Invito sets only the cookies a host needs to sign in and stay signed in. These are the
					session cookie and a few short-lived cookies during sign-in, such as the one that checks a
					Google sign-in came back to the right browser. Guests who are not signed in get no cookies
					from Invito. There are no analytics or advertising cookies, so there is no cookie banner.
				</p>
			</LegalSection>

			<LegalSection id="retention" title="How long we keep data">
				<LegalList>
					<li>Your account stays until you delete it.</li>
					<li>
						Events, guests and RSVPs stay until the host deletes the event, removes the guest or
						deletes their account. When a guest cancels their RSVP, we delete it.
					</li>
					<li>A session ends when you sign out, or after 7 days without a visit.</li>
					<li>
						Email link codes stop working once used or expired. Sign-in links expire after{" "}
						{signInLinkExpiresInMinutes} minutes.
					</li>
					<li>
						Neon&apos;s backups and Vercel&apos;s logs expire on those services&apos; schedules.
					</li>
				</LegalList>
				<p>
					A guest list a host exports as a CSV file, and a calendar file a guest downloads, are on
					that person&apos;s device. We cannot delete those copies.
				</p>
			</LegalSection>

			<LegalSection id="account-deletion" title="Deleting your account">
				<p>
					You can delete your account from your{" "}
					<Link href="/account" className={legalLinkClass}>
						account settings
					</Link>
					. That deletes your account, your sessions and sign-in methods, and every event you made
					with its inviters, guests and RSVPs. Your guests&apos; invitation links stop working at
					once. This cannot be undone, so export any guest list you want to keep first.
				</p>
			</LegalSection>

			<LegalSection id="guest-removal" title="If you are a guest">
				<p>
					A host added your name, and maybe your phone number, to invite you. To have your details
					removed, ask that host to remove you from their guest list. That deletes your name, phone
					number and RSVP.
				</p>
				<p>
					If you cannot reach the host, email us at <ContactEmailLink /> with your invitation link
					so we can find it. We will remove your details or ask the host to.
				</p>
			</LegalSection>

			<LegalSection id="your-rights" title="Your rights">
				<p>
					You can ask us for a copy of the data we hold about you, or ask us to correct or delete
					it. Hosts can do most of this themselves by editing an event, exporting a guest list or
					deleting their account. We handle personal data under the applicable laws of{" "}
					{legalDetails.governingCountry}. If those laws give you further rights, you can use them
					by contacting us.
				</p>
			</LegalSection>

			<LegalSection id="changes" title="Changes to this policy">
				<p>
					When we change this policy, we update the date at the top of this page. The{" "}
					<Link href="/terms" className={legalLinkClass}>
						terms of service
					</Link>{" "}
					cover the rest of how Invito works.
				</p>
			</LegalSection>

			<LegalSection id="contact" title="Contact">
				<p>
					Send privacy questions and removal requests to <ContactEmailLink />.
				</p>
			</LegalSection>
		</LegalPage>
	);
}
