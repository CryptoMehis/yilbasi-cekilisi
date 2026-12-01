import { OlusturmaFormu } from "@/components/OlusturmaFormu";
import { aktifDil } from "@/lib/dil-sunucu";
import { sozluk } from "@/lib/metinler";

export default async function AnaSayfa() {
  const m = sozluk(await aktifDil());
  return (
    <>
      <header className="mb-12">
        <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight text-kagit sm:text-6xl">
          {m.giris.baslik[0]}
          <br />
          {m.giris.baslik[1]}
        </h1>
        <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-kagit/85">{m.giris.aciklama}</p>
      </header>
      <OlusturmaFormu />
    </>
  );
}
