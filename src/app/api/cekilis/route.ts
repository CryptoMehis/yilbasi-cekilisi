import { depoAl } from "@/lib/depo";
import { girdiyiDogrula } from "@/lib/dogrulama";
import { govdeOku, yanit } from "@/lib/api";
import { cekilisOlustur } from "@/lib/servis";
import { istemciIp, olusturmaIzni } from "@/lib/sinir";

export async function POST(istek: Request) {
  const govde = await govdeOku(istek);
  if (!govde) return yanit({ hata: "bicim" }, 400);
  const g = girdiyiDogrula(govde);
  if (!g.tamam) return yanit({ hata: g.hata }, 400);
  if (!(await olusturmaIzni(istemciIp(istek)))) return yanit({ hata: "sinir" }, 429);

  const s = await cekilisOlustur(depoAl(), g.deger, new Date());
  if (!s.tamam) return yanit({ hata: s.hata }, 422);
  return yanit({ cekilisId: s.cekilisId, yonetimAnahtari: s.yonetimAnahtari });
}
