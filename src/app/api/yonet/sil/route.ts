import { depoAl } from "@/lib/depo";
import { dizeMi, govdeOku, yanit } from "@/lib/api";
import { cekilisSil } from "@/lib/servis";

export async function POST(istek: Request) {
  const g = await govdeOku(istek);
  if (!g || !dizeMi(g.cekilisId) || !dizeMi(g.yonetimAnahtari)) return yanit({ hata: "bicim" }, 400);
  if (!(await cekilisSil(depoAl(), g.cekilisId, g.yonetimAnahtari))) return yanit({ hata: "bulunamadi" }, 404);
  return yanit({ tamam: true });
}
