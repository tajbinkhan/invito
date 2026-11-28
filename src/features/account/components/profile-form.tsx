"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { authClient } from "@/lib/auth-client";

import { TextInputField } from "@/components/form/form-fields";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import { type ProfileValues, profileSchema } from "@/features/account/schemas/account-schemas";
import { toAuthFormError } from "@/features/auth/utils/auth-error";

type ProfileFormProps = {
	name: string;
};

/** The host's display name, saved in place. */
export function ProfileForm({ name }: ProfileFormProps) {
	const router = useRouter();
	const [saved, setSaved] = useState(false);
	const form = useForm({
		resolver: zodResolver(profileSchema),
		defaultValues: { name }
	});
	const dirty = form.formState.isDirty;

	async function onSubmit(values: ProfileValues) {
		setSaved(false);
		const { error } = await authClient.updateUser({ name: values.name });
		if (error) {
			form.setError("root", { message: toAuthFormError(error).message });
			return;
		}
		// The saved name is the new starting point, so Save turns off again.
		form.reset({ name: values.name });
		setSaved(true);
		// The header's account menu reads the name on the server.
		router.refresh();
	}

	const rootError = form.formState.errors.root;

	return (
		<form noValidate onSubmit={form.handleSubmit(onSubmit)}>
			<FieldGroup>
				<TextInputField
					control={form.control}
					name="name"
					label="Name"
					autoComplete="name"
					placeholder="Your name"
					description="Shown in your account menu."
				/>
				{rootError ? <FieldError errors={[rootError]} /> : null}
				<p role="status" className="text-success text-sm font-semibold empty:hidden">
					{saved && !dirty ? "Name saved." : ""}
				</p>
				<LoadingButton
					type="submit"
					className="self-start"
					disabled={!dirty}
					loading={form.formState.isSubmitting}
				>
					Save name
				</LoadingButton>
			</FieldGroup>
		</form>
	);
}
