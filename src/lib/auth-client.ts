import { magicLinkClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// Browser client for Better Auth. Same origin, so it needs no base URL.
export const authClient = createAuthClient({
	fetchOptions: {
		// Better Auth keeps the `fetch` it finds at import time. Looking it up on
		// each call lets MSW intercept requests in tests; the browser is unaffected.
		customFetchImpl: (input, init) => fetch(input, init)
	},
	plugins: [magicLinkClient()]
});
