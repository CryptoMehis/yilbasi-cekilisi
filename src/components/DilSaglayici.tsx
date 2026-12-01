"use client";

import { createContext, useContext, useMemo } from "react";
import type { Dil } from "@/lib/dil";
import { sozluk, type Sozluk } from "@/lib/metinler";

const DilBaglami = createContext<{ dil: Dil; m: Sozluk }>({ dil: "tr", m: sozluk("tr") });

export function DilSaglayici({ dil, children }: { dil: Dil; children: React.ReactNode }) {
  const deger = useMemo(() => ({ dil, m: sozluk(dil) }), [dil]);
  return <DilBaglami.Provider value={deger}>{children}</DilBaglami.Provider>;
}

export function useDil() {
  return useContext(DilBaglami);
}
