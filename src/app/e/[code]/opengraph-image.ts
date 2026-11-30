import { loadEventLink } from "@/features/guest-page/utils/load-event-link";
import { renderInvitationImage } from "@/features/sharing/utils/invitation-image";

// The square picture WhatsApp shows for the event link. It is the same picture as a
// guest's invitation, the design with the event's names (ADR 0007). It never
// has a guest's name, and an unavailable event link gets the design with no
// words. Next.js adds it to the page's og:image tags.

export const size = { width: 1200, height: 1200 };
export const contentType = "image/jpeg";

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
	const { code } = await params;
	const jpeg = await renderInvitationImage(await loadEventLink(code));
	return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": contentType } });
}
