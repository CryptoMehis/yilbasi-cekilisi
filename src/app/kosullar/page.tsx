import type { Metadata } from "next";
import { aktifDil } from "@/lib/dil-sunucu";
import { kosullar } from "@/lib/kosullar";

export async function generateMetadata(): Promise<Metadata> {
  return { title: kosullar(await aktifDil()).baslik };
}

export default async function KosullarSayfasi() {
  const k = kosullar(await aktifDil());
  return (
    <article className="space-y-8">
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">{k.baslik}</h1>
        <p className="mt-2 text-sm text-kagit/60">{k.guncelleme}</p>
        <p className="mt-5 text-lg leading-relaxed text-kagit/90">{k.giris}</p>
      </header>
      {k.bolumler.map((b) => (
        <section key={b.baslik} className="space-y-3">
          <h2 className="text-xl font-bold">{b.baslik}</h2>
          {b.paragraflar.map((p) => (
            <p key={p.slice(0, 40)} className="leading-relaxed text-kagit/85">
              {p}
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}
