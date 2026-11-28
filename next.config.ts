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
	allowedDevOrigins: ["football-notes-greatly-measured.trycloudflare.com"]
};

export default nextConfig;
