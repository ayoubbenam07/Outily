import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Lang = "fr" | "ar";

interface LangState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
}

function applyDocumentDirection(lang: Lang) {
  if (typeof document === "undefined") return;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.documentElement.lang = lang;
}

export const useLangStore = create<LangState>()(
  persist(
    (set, get) => ({
      lang: "fr",
      setLang: (lang) => {
        applyDocumentDirection(lang);
        set({ lang });
      },
      toggleLang: () => {
        const next: Lang = get().lang === "fr" ? "ar" : "fr";
        applyDocumentDirection(next);
        set({ lang: next });
      },
    }),
    {
      name: "outily-lang",
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyDocumentDirection(state.lang);
        }
      },
    }
  )
);
