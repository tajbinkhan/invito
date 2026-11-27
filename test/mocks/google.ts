import { HttpResponse, http } from "msw";

import { server } from "./server";

export const googleTokenUrl = "https://oauth2.googleapis.com/token";

export type GoogleProfile = {
	sub: string;
	email: string;
	emailVerified: boolean;
	name: string;
};

function base64url(value: object): string {
	return Buffer.from(JSON.stringify(value)).toString("base64url");
}

// Makes Google's token endpoint answer one test's sign-in with this profile.
// Better Auth reads the profile from the id token returned in the code
// exchange, so that is the only Google request the callback makes.
export function mockGoogleSignIn(profile: GoogleProfile): void {
	const idToken = [
		base64url({ alg: "RS256", typ: "JWT", kid: "test-key" }),
		base64url({
			iss: "https://accounts.google.com",
			aud: "test-client-id",
			sub: profile.sub,
			email: profile.email,
			email_verified: profile.emailVerified,
			name: profile.name,
			iat: Math.floor(Date.now() / 1000),
			exp: Math.floor(Date.now() / 1000) + 3600
		}),
		"signature"
	].join(".");

	server.use(
		http.post(googleTokenUrl, () =>
			HttpResponse.json({
				access_token: "google-access-token",
				id_token: idToken,
				expires_in: 3600,
				token_type: "Bearer",
				scope: "openid email profile"
			})
		)
	);
}
