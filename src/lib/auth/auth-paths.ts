// Pages that the links in the auth emails lead to. Better Auth checks the
// token first, then sends the browser here.
export const emailVerifiedPath = "/email-verified";
export const resetPasswordPath = "/reset-password";

// Where the sign-up form goes once the verification email is on its way.
export const checkEmailPath = "/check-email";
export const forgotPasswordPath = "/forgot-password";

// Where a host goes once they are signed in.
export const afterSignInPath = "/events";
