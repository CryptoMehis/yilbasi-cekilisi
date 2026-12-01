export async function postJson<T>(yol: string, govde: unknown): Promise<{ durumKodu: number; veri: T }> {
  const r = await fetch(yol, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(govde),
    cache: "no-store",
  });
  return { durumKodu: r.status, veri: (await r.json()) as T };
}

/** URL'nin `#` kısmındaki anahtar; sunucuya hiç gitmez. */
export function hashOku(): string {
  if (typeof location === "undefined") return "";
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return ""; // mesajlaşma uygulaması linki bozmuşsa "link geçersiz" ekranı gösterilir
  }
}

export function kisiLinki(katilimciId: string, anahtar: string): string {
  return `${location.origin}/k/${katilimciId}#${anahtar}`;
}

export function yonetimLinki(cekilisId: string, anahtar: string): string {
  return `${location.origin}/yonet/${cekilisId}#${anahtar}`;
}
