import { loadInvitation } from "@/features/guest-page/utils/load-invitation";
import { renderInvitationImage } from "@/features/sharing/utils/invitation-image";

// The square picture WhatsApp shows for this guest's link: the design with
// the event's names (ADR 0007). It sits under the guest's code, like the page
// (ADR 0002). Next.js adds it to the page's og:image tags.

export const size = { width: 1200, height: 1200 };
export const contentType = "image/jpeg";

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
	const { code } = await params;
	const jpeg = await renderInvitationImage(await loadInvitation(code));
	return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": contentType } });
}
