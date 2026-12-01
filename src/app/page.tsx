import { OlusturmaFormu } from "@/components/OlusturmaFormu";

export default function AnaSayfa() {
  return (
    <>
      <header className="mb-12">
        <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight text-kagit sm:text-6xl">
          Yılbaşı
          <br />
          çekilişi
        </h1>
        <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-kagit/85">
          İsimleri yaz, çekilişi yap, herkese kendi linkini gönder. Herkes yalnızca kime hediye alacağını
          görür. Organizatör bile göremez.
        </p>
      </header>
      <OlusturmaFormu />
    </>
  );
}
