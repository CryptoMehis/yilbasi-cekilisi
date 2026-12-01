import type { Sozluk } from "@/lib/metinler";
import { reklamAdresi } from "@/lib/reklam";

function ReklamCercevesi({ baslik, className }: { baslik: string; className: string }) {
  const adres = reklamAdresi();
  const disAdres = !adres.startsWith("/");
  return (
    <iframe
      src={adres}
      title={baslik}
      loading="lazy"
      referrerPolicy="no-referrer"
      // Kendi /vitrin sayfamız betiksiz düz HTML; dış reklam adresi tanımlanırsa yalıtılır.
      sandbox={
        disAdres
          ? "allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
          : undefined
      }
      className={`block border-0 ${className}`}
    />
  );
}

/**
 * Geniş ekranda sağda ve solda 160×600 sütun (sayfayla birlikte kayar), dar ekranda alt
 * bilginin üstünde tek bant.
 */
export function ReklamAlanlari({ m, yer }: { m: Sozluk; yer: "yanlar" | "alt" }) {
  if (yer === "alt") {
    return (
      <aside aria-label={m.reklam.iframeBaslik} className="mx-auto w-full max-w-[560px] px-4 pb-6 xl:hidden">
        <ReklamCercevesi baslik={m.reklam.iframeBaslik} className="h-[110px] w-full" />
      </aside>
    );
  }
  // İçerik sütunundan 120px uzakta, ekran kenarına en az 24px.
  const konum = "max(1.5rem, calc(50% - 280px - 120px - 160px))";
  return (
    <>
      <aside aria-label={m.reklam.iframeBaslik} className="absolute top-24 hidden xl:block" style={{ left: konum }}>
        <ReklamCercevesi baslik={m.reklam.iframeBaslik} className="h-[600px] w-[160px]" />
      </aside>
      <aside aria-label={m.reklam.iframeBaslik} className="absolute top-24 hidden xl:block" style={{ right: konum }}>
        <ReklamCercevesi baslik={m.reklam.iframeBaslik} className="h-[600px] w-[160px]" />
      </aside>
    </>
  );
}
