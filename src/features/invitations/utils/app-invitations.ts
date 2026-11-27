import { db } from "@/lib/db";

import { createInvitations } from "./invitations";

// The invitation module wired to the app's database. Server only: import it
// from Server Actions and Server Components, never from tests or client code.
export const invitations = createInvitations(db);
