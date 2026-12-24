import * as React from "react";
import { useLangStore } from "@/stores/useLangStore";
import { fr } from "./fr";
import { ar } from "./ar";

export function useTranslation() {
  const storeLang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);
  const toggleLang = useLangStore((s) => s.toggleLang);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const lang = mounted ? storeLang : "fr";
  const t = lang === "ar" ? ar : fr;

  return { lang, t, setLang, toggleLang };
}
