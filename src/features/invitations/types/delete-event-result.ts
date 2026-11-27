/** What deleteEventAction returns. On success the action redirects, so the browser rarely sees it. */
export type DeleteEventResult = { ok: true } | { ok: false; message: string };
