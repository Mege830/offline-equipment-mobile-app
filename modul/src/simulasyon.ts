// Komut dosyasının yorumlanması: sunucu ve tüm cihazlar burada birer nesnedir (Bölüm 5).

import { AlanModeli } from './alan.ts';
import { Cihaz } from './cihaz.ts';
import type { Durum } from './oynatma.ts';
import { Sunucu } from './sunucu.ts';
import type { AgTuru, BaslangicDosyasi, IslemIstegi, RedKodu } from './tipler.ts';

export type Komut =
  | { komut: 'zaman'; saniye: number }
  | { komut: 'cihaz_durumu'; cihaz: string; ag?: AgTuru; pil?: number }
  | ({ komut: 'islem'; cihaz: string; kapanma?: boolean } & IslemIstegi)
  | { komut: 'senkron'; cihaz: string; yanit_kayip?: boolean }
  | { komut: 'kapat' | 'ac'; cihaz: string }
  | { komut: 'sorgu'; yer: string };

/** Komutun sonucu: kabulde ek alanlar, redde hata kodu. */
type KomutSonucu = { durum: 'TAMAM' } | { durum: 'RED'; kod: RedKodu };
export type SonucSatiri = { no: number; komut: string } & KomutSonucu;

const tamam = (alanlar: object = {}): KomutSonucu => ({ durum: 'TAMAM', ...alanlar });
const red = (kod: RedKodu): KomutSonucu => ({ durum: 'RED', kod });

const durumAlanlari = (durum: Durum) => ({
  ekipmanlar: Object.fromEntries(durum.ekipmanlar),
  stok: Object.fromEntries(durum.stok),
});

export class Simulasyon {
  private simdi = 0;
  private no = 0;
  private readonly sunucu: Sunucu;
  private readonly cihazlar: Map<string, Cihaz>;

  constructor(dosya: BaslangicDosyasi) {
    const alan = new AlanModeli(dosya);
    this.sunucu = new Sunucu(alan);
    this.cihazlar = new Map(dosya.cihazlar.map((c) => [c.id, new Cihaz(c.id, alan)]));
  }

  calistir(komut: Komut): SonucSatiri {
    return { no: ++this.no, komut: komut.komut, ...this.isle(komut) };
  }

  private isle(komut: Komut): KomutSonucu {
    if (komut.komut === 'zaman') {
      if (komut.saniye < this.simdi) return red('ZAMAN_GERI');
      this.simdi = komut.saniye;
      return tamam();
    }
    if (komut.komut === 'sorgu' && komut.yer === 'SUNUCU') {
      const { durum, islemler } = this.sunucu.sorgu();
      return tamam({ ...durumAlanlari(durum), islemler });
    }

    // Kalan tüm komutlar bir cihaza yöneliktir ve ilk kontrolleri aynıdır (K11).
    const cihaz = this.cihazlar.get(komut.komut === 'sorgu' ? komut.yer : komut.cihaz);
    if (!cihaz) return red('BULUNAMADI');

    switch (komut.komut) {
      case 'cihaz_durumu':
        if (komut.ag !== undefined) cihaz.ag = komut.ag;
        if (komut.pil !== undefined) cihaz.pil = komut.pil;
        return tamam();
      case 'islem':
        return this.islem(cihaz, komut, komut.kapanma === true);
      case 'senkron':
        return this.senkron(cihaz, komut.yanit_kayip === true);
      case 'kapat':
        cihaz.kapat();
        return tamam();
      case 'ac':
        cihaz.ac();
        return tamam();
      case 'sorgu':
        return tamam({
          acik: cihaz.acik,
          saat: cihaz.saat,
          ...durumAlanlari(cihaz.gorunum()),
          bekleyen: cihaz.bekleyen.map((i) => i.islem_id),
          sonraki_deneme: cihaz.sonrakiDeneme,
        });
    }
  }

  private islem(cihaz: Cihaz, istek: IslemIstegi, kapanma: boolean): KomutSonucu {
    const hazir = cihaz.islemHazirla(istek);
    if (!hazir.tamam) return red(hazir.kod);
    if (kapanma) {
      cihaz.kapat(); // islemYaz çağrılmadığı için hiçbir şey kaydedilmez
      return red('UYGULAMA_KAPANDI');
    }
    cihaz.islemYaz(hazir.deger);
    return tamam({ islem_id: hazir.deger.islem_id, saat: hazir.deger.saat });
  }

  private senkron(cihaz: Cihaz, yanitKayip: boolean): KomutSonucu {
    const giden = cihaz.senkronBaslat(this.simdi);
    if (!giden.tamam) return red(giden.kod);
    const yanit = this.sunucu.senkron(giden.deger);
    if (yanitKayip) {
      cihaz.agHatasi(this.simdi);
      return red('YANIT_KAYBI');
    }
    const { veri, sonuc } = cihaz.senkronHesapla(yanit);
    cihaz.senkronYaz(veri);
    return tamam(sonuc);
  }
}
