// K7 - senkronizasyonun sunucu tarafı.

import type { AlanModeli } from './alan.ts';
import { degisenSonuclar, oynat, sirala } from './oynatma.ts';
import type { Durum, Oynatma } from './oynatma.ts';
import type { Islem, IslemSonucu, SunucuYaniti } from './tipler.ts';

export class Sunucu {
  private alan: AlanModeli;
  /** Sunucu kaydı: ulaşmış tüm işlemler. İşlem numarası anahtar olduğu için tekrar eklenemez. */
  private readonly kayit = new Map<string, Islem>();

  constructor(alan: AlanModeli) {
    this.alan = alan;
  }

  /** Başlangıç dosyası değiştiğinde kayıt korunur, durum yeni değerlerle oynatılır. */
  alanDegistir(alan: AlanModeli): void {
    this.alan = alan;
  }

  senkron(gelenler: readonly Islem[]): SunucuYaniti {
    const onceki = this.oynat().sonuclar;

    // 2. adım: kayıtta olan işlem numaraları tekrar sayılır, diğerleri eklenir.
    let gonderilen = 0;
    let tekrar = 0;
    for (const islem of gelenler) {
      if (this.kayit.has(islem.islem_id)) {
        tekrar++;
      } else {
        this.kayit.set(islem.islem_id, islem);
        gonderilen++;
      }
    }

    // 3. adım: kaydın tamamı baştan oynatılır.
    const sonraki = this.oynat().sonuclar;
    const sonucu = new Map(sonraki.map((s) => [s.islem_id, s]));
    return {
      gonderilen,
      tekrar,
      sonuclar: gelenler.map((i) => sonucu.get(i.islem_id)!),
      degisenler: degisenSonuclar(onceki, sonraki),
      kayit: sirala([...this.kayit.values()], this.alan),
    };
  }

  sorgu(): { durum: Durum; islemler: (IslemSonucu & { saat: number })[] } {
    const { durum, sonuclar } = this.oynat();
    const islemler = sonuclar.map(({ islem_id, ...sonuc }) => ({
      islem_id,
      saat: this.kayit.get(islem_id)!.saat,
      ...sonuc,
    }));
    return { durum, islemler };
  }

  /**
   * Bir cihazın kayıttaki en büyük sıra numarası ve saati. Verisi silinmiş bir tablet yeniden
   * kurulurken kullanılır. Yoksa tablet eski işlem numaralarını yeniden üretir, sunucu da
   * yeni işlemleri tekrar sanıp kaydetmezdi.
   */
  cihazOzeti(cihaz: string): { sayac: number; saat: number } {
    let sayac = 0;
    let saat = 0;
    for (const islem of this.kayit.values()) {
      if (islem.cihaz !== cihaz) continue;
      sayac = Math.max(sayac, Number(islem.islem_id.slice(cihaz.length + 1)));
      saat = Math.max(saat, islem.saat);
    }
    return { sayac, saat };
  }

  private oynat(): Oynatma {
    return oynat([...this.kayit.values()], this.alan);
  }
}
