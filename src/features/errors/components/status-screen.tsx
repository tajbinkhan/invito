import type { ReactNode } from "react";

import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle
} from "@/components/ui/empty";

import { ArchArt } from "@/features/brand/components/arch-art";
import { Logo } from "@/features/brand/components/logo";

type StatusScreenProps = {
	title: string;
	description: string;
	/** The buttons under the message, such as a link home. */
	actions: ReactNode;
	/** Small print under the actions, such as an error's reference code. */
	footnote?: ReactNode;
};

/**
 * The full-page frame for the 404 and error screens: the logo, the gold arch,
 * one heading, a short message and the ways out. It has no hooks, so it works
 * in Server and Client Components alike.
 */
export function StatusScreen({ title, description, actions, footnote }: StatusScreenProps) {
	return (
		<main className="flex min-h-dvh flex-1 flex-col items-center justify-center gap-8 px-4 py-10">
			<Logo />
			<Empty className="max-w-130 flex-none">
				<EmptyHeader>
					<EmptyMedia>
						<ArchArt />
					</EmptyMedia>
					<EmptyTitle>
						<h1>{title}</h1>
					</EmptyTitle>
					<EmptyDescription>{description}</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<div className="flex flex-wrap justify-center gap-3">{actions}</div>
					{footnote}
				</EmptyContent>
			</Empty>
		</main>
	);
}
