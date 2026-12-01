import { depoAl } from "@/lib/depo";
import { dizeMi, govdeOku, istegeBagliDize, yanit } from "@/lib/api";
import { linkAc } from "@/lib/servis";

/** Geçersiz link de 200 döner: durum kodu linkin varlığını sızdırmasın. */
export async function POST(istek: Request) {
  const g = await govdeOku(istek);
  if (
    !g ||
    !dizeMi(g.katilimciId) ||
    !dizeMi(g.anahtar) ||
    !istegeBagliDize(g.pin) ||
    !istegeBagliDize(g.yeniPin)
  ) {
    return yanit({ hata: "bicim" }, 400);
  }
  const s = await linkAc(
    depoAl(),
    { katilimciId: g.katilimciId, anahtar: g.anahtar, pin: g.pin, yeniPin: g.yeniPin },
    new Date(),
  );
  return yanit(s);
}
