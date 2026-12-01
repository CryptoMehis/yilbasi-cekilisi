import { depoAl } from "@/lib/depo";
import { dizeMi, govdeOku, yanit } from "@/lib/api";
import { yonetimGetir } from "@/lib/servis";

export async function POST(istek: Request) {
  const g = await govdeOku(istek);
  if (!g || !dizeMi(g.cekilisId) || !dizeMi(g.yonetimAnahtari)) return yanit({ hata: "bicim" }, 400);
  const y = await yonetimGetir(depoAl(), g.cekilisId, g.yonetimAnahtari);
  if (!y) return yanit({ hata: "bulunamadi" }, 404);
  return yanit(y);
}
