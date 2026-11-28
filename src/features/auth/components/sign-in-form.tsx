"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { authClient } from "@/lib/auth-client";
import { afterSignInPath, forgotPasswordPath, signInLinkPath } from "@/lib/auth/auth-paths";

import { TextInputField } from "@/components/form/form-fields";
import { buttonVariants } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import { type SignInValues, signInSchema } from "@/features/auth/schemas/auth-schemas";
import { toAuthFormError } from "@/features/auth/utils/auth-error";

export function SignInForm() {
	const router = useRouter();
	const form = useForm({
		resolver: zodResolver(signInSchema),
		defaultValues: { email: "", password: "" }
	});

	async function onSubmit(values: SignInValues) {
		const { error } = await authClient.signIn.email({
			email: values.email,
			password: values.password
		});
		if (error) {
			const { field, message } = toAuthFormError(error);
			form.setError(field, { message });
			return;
		}
		router.push(afterSignInPath);
		router.refresh();
	}

	const rootError = form.formState.errors.root;

	return (
		<form method="post" noValidate onSubmit={form.handleSubmit(onSubmit)}>
			<FieldGroup>
				<TextInputField
					control={form.control}
					name="email"
					label="Email"
					type="email"
					autoComplete="email"
					placeholder="you@example.com"
				/>
				<TextInputField
					control={form.control}
					name="password"
					label="Password"
					type="password"
					autoComplete="current-password"
					placeholder="Your password"
				/>
				<Link
					href={forgotPasswordPath}
					className="text-primary text-small -mt-3 inline-flex min-h-6 items-center self-end font-semibold underline underline-offset-3"
				>
					Forgot your password?
				</Link>
				{rootError ? <FieldError errors={[rootError]} /> : null}
				<LoadingButton type="submit" size="lg" loading={form.formState.isSubmitting}>
					Sign in
				</LoadingButton>
				<Link href={signInLinkPath} className={buttonVariants({ variant: "ghost", size: "lg" })}>
					Email me a sign-in link instead
				</Link>
			</FieldGroup>
		</form>
	);
}
