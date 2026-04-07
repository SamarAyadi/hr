import React, { createContext, useCallback, useContext, useState } from "react";

export type CompareCategory = "UI/UX" | "Frontend" | "Backend" | "Mobile" | "Data" | "DevOps" | "Management" | "Other";

export interface ComparedCandidate {
  id: string;
  name: string;
  initials: string;
  gradColors: [string, string];
  title: string;
  location: string;
  exp: string;
  available: boolean;
  category: CompareCategory;
  rating: number;
  addedAt: number;
  followed: boolean;
}

interface CompareContextValue {
  compared: ComparedCandidate[];
  isCompared: (id: string) => boolean;
  addToCompare: (candidate: Omit<ComparedCandidate, "addedAt">) => void;
  updateEntry: (id: string, updates: Partial<Pick<ComparedCandidate, "category" | "rating">>) => void;
  removeFromCompare: (id: string) => void;
  clearAll: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [compared, setCompared] = useState<ComparedCandidate[]>([]);

  const isCompared = useCallback((id: string) => compared.some((c) => c.id === id), [compared]);

  const addToCompare = useCallback((candidate: Omit<ComparedCandidate, "addedAt">) => {
    setCompared((prev) => {
      const existing = prev.findIndex((c) => c.id === candidate.id);
      if (existing !== -1) {
        return prev.map((c, i) => i === existing ? { ...c, ...candidate, addedAt: c.addedAt } : c);
      }
      return [...prev, { ...candidate, addedAt: Date.now() }];
    });
  }, []);

  const updateEntry = useCallback((id: string, updates: Partial<Pick<ComparedCandidate, "category" | "rating">>) => {
    setCompared((prev) => prev.map((c) => c.id === id ? { ...c, ...updates } : c));
  }, []);

  const removeFromCompare = useCallback((id: string) => {
    setCompared((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const clearAll = useCallback(() => setCompared([]), []);

  return (
    <CompareContext.Provider value={{ compared, isCompared, addToCompare, updateEntry, removeFromCompare, clearAll }}>
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used inside <CompareProvider>");
  return ctx;
}
