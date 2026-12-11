// Alan modeli: başlangıç dosyasındaki listeleri kimlikle aranabilir hâle getirir.
// Hiçbir değer koda gömülmez, hepsi dosyadan gelir (Bölüm 3).

import type {
  Ayarlar, BaslangicDosyasi, CihazTanimi, Ekipman, Kullanici, Malzeme,
} from './tipler.ts';

export class AlanModeli {
  readonly ayarlar: Ayarlar;
  readonly kullanicilar: ReadonlyMap<string, Kullanici>;
  readonly ekipmanlar: ReadonlyMap<string, Ekipman>;
  readonly malzemeler: ReadonlyMap<string, Malzeme>;
  readonly cihazlar: ReadonlyMap<string, CihazTanimi>;
  private readonly sinirlar: ReadonlyMap<string, number>;

  constructor(dosya: BaslangicDosyasi) {
    this.ayarlar = dosya.ayarlar;
    this.kullanicilar = new Map(dosya.kullanicilar.map((k) => [k.id, k]));
    this.ekipmanlar = new Map(dosya.ekipmanlar.map((e) => [e.id, e]));
    this.malzemeler = new Map(dosya.malzemeler.map((m) => [m.id, m]));
    this.cihazlar = new Map(dosya.cihazlar.map((c) => [c.id, c]));
    this.sinirlar = new Map(
      Object.entries(dosya.roller).map(([rol, r]) => [rol, r.en_fazla_ekipman]),
    );
  }

  /** Kullanıcının rolüne göre ödünç sınırı. */
  oduncSiniri(kullanici: Kullanici): number {
    return this.sinirlar.get(kullanici.rol) ?? Infinity;
  }

  /** Toplam sırada kullanılan cihaz numarası (K3). */
  cihazNo(cihaz: string): number {
    return this.cihazlar.get(cihaz)?.no ?? 0;
  }
}
