"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

// Keeps a multi-step flow in the browser history, so Back and Forward move
// between steps instead of leaving the page. Each move adds an entry with
// ?step=N (the entry's position); the steps themselves stay in memory.

type StepHistory<Step> = {
	entries: Step[];
	/** 1-based position of the shown entry. */
	position: number;
};

/** Which entry ?step= asks for, or null when it names none of the entries kept. */
export function requestedPosition(param: string | null, entryCount: number): number | null {
	if (param === null) return 1;
	const position = Number(param);
	return Number.isInteger(position) && position >= 1 && position <= entryCount ? position : null;
}

export function useStepHistory<Step>(first: Step) {
	const pathname = usePathname();
	const stepParam = useSearchParams().get("step");
	const [history, setHistory] = useState<StepHistory<Step>>({ entries: [first], position: 1 });

	// A reload with ?step= starts over at the first step, as the steps were
	// only in memory.
	useEffect(() => {
		if (requestedPosition(stepParam, 1) === null) window.history.replaceState(null, "", pathname);
		// Only on the first render: later ?step= changes come from go() and Back.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// Back and Forward change ?step=; show the entry it names. A ?step= past the
	// kept entries comes from go(), which has already moved, so it is ignored.
	const [seenParam, setSeenParam] = useState(stepParam);
	if (stepParam !== seenParam) {
		setSeenParam(stepParam);
		const position = requestedPosition(stepParam, history.entries.length);
		if (position !== null && position !== history.position) {
			setHistory(current => ({ ...current, position }));
		}
	}

	/** Moves to a new step, as a new history entry. Steps after the current one are dropped. */
	const go = useCallback(
		(next: Step) => {
			const position = history.position + 1;
			// Outside the state update, which React may run twice in development.
			window.history.pushState(null, "", `${pathname}?step=${position}`);
			setHistory(current => ({
				entries: [...current.entries.slice(0, current.position), next],
				position: current.position + 1
			}));
		},
		[pathname, history.position]
	);

	/** Changes the shown step in place, without a new history entry. */
	const replace = useCallback((next: Step) => {
		setHistory(current => {
			const entries = [...current.entries];
			entries[current.position - 1] = next;
			return { ...current, entries };
		});
	}, []);

	return { step: history.entries[history.position - 1] ?? first, go, replace };
}
