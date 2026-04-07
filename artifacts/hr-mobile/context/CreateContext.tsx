import React, { createContext, useContext, useState, useCallback } from "react";

export interface WorkshotDraft {
  videoUri: string | null;
  coverUri: string | null;
  caption: string;
  jobType: string;
  position: string;
  experience: string;
  trimStart: number;
  trimEnd: number;
}

interface CreateContextType {
  draft: WorkshotDraft;
  setVideoUri: (uri: string) => void;
  setCoverUri: (uri: string) => void;
  setCaption: (v: string) => void;
  setJobType: (v: string) => void;
  setPosition: (v: string) => void;
  setExperience: (v: string) => void;
  setTrim: (start: number, end: number) => void;
  resetDraft: () => void;
}

const DEFAULT_DRAFT: WorkshotDraft = {
  videoUri: null,
  coverUri: null,
  caption: "",
  jobType: "",
  position: "",
  experience: "",
  trimStart: 0,
  trimEnd: 100,
};

const CreateContext = createContext<CreateContextType | null>(null);

export function CreateProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState<WorkshotDraft>(DEFAULT_DRAFT);

  const setVideoUri = useCallback((uri: string) =>
    setDraft((d) => ({ ...d, videoUri: uri })), []);

  const setCoverUri = useCallback((uri: string) =>
    setDraft((d) => ({ ...d, coverUri: uri })), []);

  const setCaption = useCallback((v: string) =>
    setDraft((d) => ({ ...d, caption: v })), []);

  const setJobType = useCallback((v: string) =>
    setDraft((d) => ({ ...d, jobType: v })), []);

  const setPosition = useCallback((v: string) =>
    setDraft((d) => ({ ...d, position: v })), []);

  const setExperience = useCallback((v: string) =>
    setDraft((d) => ({ ...d, experience: v })), []);

  const setTrim = useCallback((start: number, end: number) =>
    setDraft((d) => ({ ...d, trimStart: start, trimEnd: end })), []);

  const resetDraft = useCallback(() => setDraft(DEFAULT_DRAFT), []);

  return (
    <CreateContext.Provider value={{
      draft, setVideoUri, setCoverUri, setCaption,
      setJobType, setPosition, setExperience, setTrim, resetDraft,
    }}>
      {children}
    </CreateContext.Provider>
  );
}

export function useCreate() {
  const ctx = useContext(CreateContext);
  if (!ctx) throw new Error("useCreate must be used inside CreateProvider");
  return ctx;
}
