import { db } from "@/lib/db";
import { sendAuthEmail } from "@/lib/email";
import { serverEnv } from "@/lib/env/server";

import { createAuth } from "./create-auth";

// The app's Better Auth server. Server only.
export const auth = createAuth({
	db,
	baseURL: serverEnv.BETTER_AUTH_URL,
	secret: serverEnv.BETTER_AUTH_SECRET,
	google: {
		clientId: serverEnv.GOOGLE_CLIENT_ID,
		clientSecret: serverEnv.GOOGLE_CLIENT_SECRET
	},
	sendEmail: sendAuthEmail
});
