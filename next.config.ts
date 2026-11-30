import type { NextConfig } from "next";

// Validate env at startup: `next dev`, `next build` and `next start` stop with
// a list of missing or invalid variables before serving anything.
import "./src/lib/env/client";
import "./src/lib/env/server";

const nextConfig: NextConfig = {
	/* config options here */
	cacheComponents: true,
	partialPrefetching: true,
	reactCompiler: true,
	logging: {
		browserToTerminal: false,
		serverFunctions: false
	},
	devIndicators: false,
	turbopack: {
		rules: {
			"*.css": {
				loaders: ["@tailwindcss/turbopack"],
				as: "*.css"
			}
		}
	},
	allowedDevOrigins: ["*.trycloudflare.com"],
	// The link preview pictures for invitations and event links (ADR 0007)
	// draw with a native module and read their fonts and backgrounds from disk
	// at request time.
	serverExternalPackages: ["@napi-rs/canvas"],
	outputFileTracingIncludes: {
		"/i/**": ["./src/features/sharing/assets/**/*"],
		"/e/**": ["./src/features/sharing/assets/**/*"]
	}
};

export default nextConfig;
