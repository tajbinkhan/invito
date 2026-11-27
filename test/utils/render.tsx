import { type RenderOptions, render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement, ReactNode } from "react";

// Wrap components in the same providers the app uses. When the app gains an
// app-level provider in `src/providers/`, add it here too.
function AppProviders({ children }: { children: ReactNode }) {
	return <>{children}</>;
}

export function renderWithProviders(ui: ReactElement, options?: Omit<RenderOptions, "wrapper">) {
	return {
		user: userEvent.setup(),
		...render(ui, { wrapper: AppProviders, ...options })
	};
}

export { screen, waitFor, within } from "@testing-library/react";
