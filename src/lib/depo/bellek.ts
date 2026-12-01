import { beklemeSuresi, type CekilisKaydi, type Depo, type DenemeSonucu, type KatilimciKaydi } from "./tipler";

/**
 * Test ve Redis'siz yerel geliştirme için bellek içi depo. Her yöntem tek bir eşzamanlı
 * blokta çalıştığı için Node tek iş parçacığında atomiktir. TTL uygulanmaz.
 */
export class BellekDepo implements Depo {
  private cekilisler = new Map<string, CekilisKaydi>();
  private katilimcilar = new Map<string, KatilimciKaydi>();

  async kaydet(c: CekilisKaydi, k: KatilimciKaydi[]): Promise<void> {
    this.cekilisler.set(c.id, structuredClone(c));
    for (const x of k) this.katilimcilar.set(x.id, structuredClone(x));
  }

  async cekilisGetir(id: string): Promise<CekilisKaydi | null> {
    const c = this.cekilisler.get(id);
    return c ? structuredClone(c) : null;
  }

  async katilimciGetir(id: string): Promise<KatilimciKaydi | null> {
    const k = this.katilimcilar.get(id);
    return k ? structuredClone(k) : null;
  }

  async katilimcilariGetir(ids: string[]): Promise<(KatilimciKaydi | null)[]> {
    return Promise.all(ids.map((id) => this.katilimciGetir(id)));
  }

  async ilkAcilis(id: string, pinHash: string, zaman: string): Promise<boolean> {
    const k = this.katilimcilar.get(id);
    if (!k || k.acilis) return false;
    k.acilis = zaman;
    k.pinHash = pinHash;
    return true;
  }

  async denemeBaslat(id: string, simdi: number): Promise<DenemeSonucu> {
    const k = this.katilimcilar.get(id);
    if (!k) return { durum: "devam" };
    if (k.beklemeBitis > simdi) return { durum: "bekle", bitis: k.beklemeBitis };
    k.ardisikYanlis += 1;
    const sure = beklemeSuresi(k.ardisikYanlis);
    if (sure > 0) k.beklemeBitis = simdi + sure;
    return { durum: "devam" };
  }

  async dogruPin(id: string): Promise<void> {
    const k = this.katilimcilar.get(id);
    if (!k) return;
    k.ardisikYanlis = 0;
    k.beklemeBitis = 0;
  }

  async yanlisPin(id: string): Promise<number> {
    const k = this.katilimcilar.get(id);
    if (!k) return 0;
    k.toplamYanlis += 1;
    return k.toplamYanlis;
  }

  async sil(cekilisId: string): Promise<void> {
    const c = this.cekilisler.get(cekilisId);
    if (!c) return;
    for (const id of c.katilimcilar) this.katilimcilar.delete(id);
    this.cekilisler.delete(cekilisId);
  }
}
