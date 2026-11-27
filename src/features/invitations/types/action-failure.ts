/** What every Server Action returns when it fails: a message the host can act on. */
export type ActionFailure = { ok: false; message: string };
