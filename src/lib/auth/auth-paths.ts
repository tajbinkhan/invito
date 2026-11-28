// Pages that the links in the auth emails lead to. Better Auth checks the
// token first, then sends the browser here.
export const emailVerifiedPath = "/email-verified";
export const resetPasswordPath = "/reset-password";

// Where the sign-up form goes once the verification email is on its way.
export const checkEmailPath = "/check-email";
export const forgotPasswordPath = "/forgot-password";

// Asks for an emailed sign-in link, and is where a bad link lands.
export const signInLinkPath = "/sign-in-link";
export const signInLinkExpiresInMinutes = 15;

// Where both links of an email change land. The first goes to the current
// address and leads to `confirmed`; the second goes to the new address and
// leads to `changed`. Better Auth adds `&error=` to either for a bad link.
export const emailChangePath = "/email-change";
export const emailChangeConfirmedPath = `${emailChangePath}?step=confirmed`;
export const emailChangedPath = `${emailChangePath}?step=changed`;

// Where a host goes once they are signed in.
export const afterSignInPath = "/events";
