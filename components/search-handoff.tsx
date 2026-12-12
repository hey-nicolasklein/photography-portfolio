"use client";

import { createContext, useRef, type ReactNode, type RefObject } from "react";

// Keep keystrokes entered while the gallery route is loading.
export const SearchDraft = createContext<RefObject<string> | null>(null);

export function SearchHandoff({ children }: { children: ReactNode }) {
    const draft = useRef("");
    return <SearchDraft.Provider value={draft}>{children}</SearchDraft.Provider>;
}
