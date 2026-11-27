/** What every Server Action returns when it fails, with a message the host can act on. */
export type ActionFailure = { ok: false; message: string };
