"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  emptyContract,
  sampleContract,
  samplePromise,
  type ContractRecord,
  type PromiseRecord,
  type SampleId,
} from "@/lib/contracts";
import { defaultFinanceInputs, type FinanceInputs } from "@/lib/finance";
import { getMessage, type Language, type TranslationKey } from "@/lib/i18n";

type AppState = {
  language: Language;
  contract: ContractRecord;
  promises: PromiseRecord;
  finance: FinanceInputs;
  sampleId: SampleId | null;
  fileName: string | null;
  source: "sample" | "ai" | "manual";
};

type AppContextValue = AppState & {
  hydrated: boolean;
  setLanguage: (language: Language) => void;
  setContract: (contract: ContractRecord) => void;
  setPromises: (promises: PromiseRecord) => void;
  setFinance: (finance: FinanceInputs) => void;
  setSample: (id: SampleId) => void;
  setFileName: (name: string | null) => void;
  setSource: (source: AppState["source"]) => void;
  clearAnalysis: () => void;
  t: (key: TranslationKey) => string;
};

const STORAGE_KEY = "probashbondhu-session-v1";
const defaults: AppState = {
  language: "bn",
  contract: emptyContract(),
  promises: samplePromise("discrepancies"),
  finance: { ...defaultFinanceInputs },
  sampleId: null,
  fileName: null,
  source: "manual",
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaults);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: Partial<AppState> = JSON.parse(stored);
        // Restore browser-only data after hydration so server and client markup match.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setState((current) => ({
          ...current,
          ...parsed,
          language: parsed.language === "en" ? "en" : "bn",
        }));
      } else {
        const savedLanguage = localStorage.getItem("probashbondhu-language");
        if (savedLanguage === "en" || savedLanguage === "bn") {
          setState((current) => ({ ...current, language: savedLanguage }));
        }
      }
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = state.language;
  }, [state.language]);

  useEffect(() => {
    if (hydrated) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const value = useMemo<AppContextValue>(() => ({
    ...state,
    hydrated,
    setLanguage: (language) => {
      localStorage.setItem("probashbondhu-language", language);
      setState((current) => ({ ...current, language }));
    },
    setContract: (contract) => setState((current) => ({ ...current, contract })),
    setPromises: (promises) => setState((current) => ({ ...current, promises })),
    setFinance: (finance) => setState((current) => ({ ...current, finance })),
    setSample: (id) => setState((current) => ({
      ...current,
      sampleId: id,
      contract: sampleContract(id),
      promises: samplePromise(id),
      fileName: id === "matched" ? "synthetic-arabic-employment-contract.pdf" : `synthetic-${id}-sample.pdf`,
      source: "sample",
    })),
    setFileName: (fileName) => setState((current) => ({ ...current, fileName })),
    setSource: (source) => setState((current) => ({
      ...current,
      source,
      sampleId: source === "sample" ? current.sampleId : null,
    })),
    clearAnalysis: () => setState((current) => ({
      ...defaults,
      language: current.language,
    })),
    t: (key) => getMessage(state.language, key),
  }), [state, hydrated]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppState must be used inside AppProvider");
  return context;
}
