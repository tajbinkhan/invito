"use client";

import { createContext, useContext, useEffect } from "react";

export type UnsavedChanges = {
	/** Marks one part of the page (such as "details") as having unsaved edits, or not. */
	setUnsaved: (key: string, unsaved: boolean) => void;
	/** Whether that part has unsaved edits. */
	isUnsaved: (key: string) => boolean;
};

// Outside a provider (a form rendered on its own, as in tests) nothing is tracked.
export const UnsavedChangesContext = createContext<UnsavedChanges>({
	setUnsaved: () => {},
	isUnsaved: () => false
});

export function useUnsavedChanges(): UnsavedChanges {
	return useContext(UnsavedChangesContext);
}

/** Reports whether one part of the page has unsaved edits, and clears it when that part goes away. */
export function useReportUnsaved(key: string, unsaved: boolean) {
	const { setUnsaved } = useUnsavedChanges();
	useEffect(() => {
		setUnsaved(key, unsaved);
	}, [key, unsaved, setUnsaved]);
	useEffect(() => () => setUnsaved(key, false), [key, setUnsaved]);
}
