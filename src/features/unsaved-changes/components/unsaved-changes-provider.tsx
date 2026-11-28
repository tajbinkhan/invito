"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";

import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

import {
	type UnsavedChanges,
	UnsavedChangesContext
} from "@/features/unsaved-changes/hooks/use-unsaved-changes";
import { shouldGuardLink } from "@/features/unsaved-changes/utils/should-guard-link";

/**
 * Tracks unsaved edits on a page and asks before they are lost: the browser's
 * own prompt on reload or closing the tab, and a dialog when the host clicks a
 * link to another page. The browser's Back button is not caught.
 */
export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
	const router = useRouter();
	const [unsavedKeys, setUnsavedKeys] = useState<ReadonlySet<string>>(new Set());
	const [pendingHref, setPendingHref] = useState<string | null>(null);
	const anyUnsaved = unsavedKeys.size > 0;

	const setUnsaved = useCallback((key: string, unsaved: boolean) => {
		setUnsavedKeys(current => {
			if (current.has(key) === unsaved) return current;
			const next = new Set(current);
			if (unsaved) next.add(key);
			else next.delete(key);
			return next;
		});
	}, []);

	const value = useMemo<UnsavedChanges>(
		() => ({ setUnsaved, isUnsaved: key => unsavedKeys.has(key) }),
		[setUnsaved, unsavedKeys]
	);

	useEffect(() => {
		if (!anyUnsaved) return;

		function onBeforeUnload(event: BeforeUnloadEvent) {
			event.preventDefault();
		}

		// Capture phase, so the prompt opens before Next.js's Link navigates.
		function onClick(event: MouseEvent) {
			if (event.defaultPrevented || !(event.target instanceof Element)) return;
			const anchor = event.target.closest("a[href]");
			if (!(anchor instanceof HTMLAnchorElement)) return;
			const guard = shouldGuardLink(
				{
					href: anchor.href,
					target: anchor.target,
					download: anchor.hasAttribute("download"),
					button: event.button,
					metaKey: event.metaKey,
					ctrlKey: event.ctrlKey,
					shiftKey: event.shiftKey,
					altKey: event.altKey
				},
				new URL(window.location.href)
			);
			if (!guard) return;
			event.preventDefault();
			event.stopPropagation();
			const next = new URL(anchor.href);
			setPendingHref(`${next.pathname}${next.search}${next.hash}`);
		}

		window.addEventListener("beforeunload", onBeforeUnload);
		document.addEventListener("click", onClick, true);
		return () => {
			window.removeEventListener("beforeunload", onBeforeUnload);
			document.removeEventListener("click", onClick, true);
		};
	}, [anyUnsaved]);

	function leave() {
		if (!pendingHref) return;
		const href = pendingHref;
		setPendingHref(null);
		setUnsavedKeys(new Set());
		router.push(href);
	}

	return (
		<UnsavedChangesContext value={value}>
			{children}
			<AlertDialog
				open={pendingHref !== null}
				onOpenChange={open => (open ? null : setPendingHref(null))}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Leave without saving?</AlertDialogTitle>
						<AlertDialogDescription>
							You have changes on this page that you haven&apos;t saved. If you leave now, they are
							lost.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Keep editing</AlertDialogCancel>
						<Button variant="destructive" onClick={leave}>
							Leave without saving
						</Button>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</UnsavedChangesContext>
	);
}
