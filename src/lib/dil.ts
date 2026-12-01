export type Dil = "tr" | "en";

export const DIL_CEREZI = "dil";

/**
 * Önce kullanıcının seçtiği dil (çerez); yoksa tarayıcının ilk tercih ettiği dil
 * Türkçeyse Türkçe, başka bir dilse İngilizce; hiç bilgi yoksa Türkçe.
 */
export function dilBelirle(cerez: string | undefined, acceptLanguage: string | null | undefined): Dil {
  if (cerez === "tr" || cerez === "en") return cerez;
  const ilk = acceptLanguage?.split(",")[0]?.trim().toLowerCase();
  if (!ilk) return "tr";
  return ilk.startsWith("tr") ? "tr" : "en";
}
