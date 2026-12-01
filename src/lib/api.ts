/** Önbelleğe alınmayan JSON yanıtı. */
export function yanit(veri: unknown, durum = 200): Response {
  return Response.json(veri, { status: durum, headers: { "Cache-Control": "no-store" } });
}

/** Gövdeyi nesne olarak okur; JSON değilse ya da nesne değilse `null`. */
export async function govdeOku(istek: Request): Promise<Record<string, unknown> | null> {
  try {
    const veri: unknown = await istek.json();
    return typeof veri === "object" && veri !== null && !Array.isArray(veri)
      ? (veri as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function dizeMi(x: unknown): x is string {
  return typeof x === "string";
}

export function istegeBagliDize(x: unknown): x is string | undefined {
  return x === undefined || typeof x === "string";
}
