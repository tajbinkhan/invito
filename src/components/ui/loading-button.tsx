import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type LoadingButtonProps = ComponentProps<typeof Button> & {
	loading?: boolean;
};

// The one button for any action with a pending state. While `loading` is true
// it is disabled and shows a spinner before its label.
function LoadingButton({ loading = false, disabled, children, ...props }: LoadingButtonProps) {
	return (
		<Button disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
			{loading ? <Spinner data-icon="inline-start" /> : null}
			{children}
		</Button>
	);
}

export { LoadingButton, type LoadingButtonProps };
