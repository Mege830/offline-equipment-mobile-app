// Tek bir tablet: K2 (saat), K6 (yerel görünüm), K7 (senkronizasyonun cihaz tarafı),
// K8 (ağ, pil, yeniden deneme), K10 (yaşam döngüsü) ve K11 (doğrulama sırası).
//
// Sınıf ne gerçek ağa ne veri tabanına dokunur. Yazma gerektiren iki olay iki adımlıdır:
//   1) "hazırla / hesapla" yeni veriyi üretir, cihazı DEĞİŞTİRMEZ,
//   2) "yaz" üretilen veriyi cihaza geçirir.
// Mobil uygulama iki adımın arasında veriyi SQLite'a tek işlemle yazar. Uygulama arada
// kapanırsa 2. adım hiç olmamış sayılır; K10'daki atomik yazım böyle sağlanır.

import type { AlanModeli } from './alan.ts';
import { degisenSonuclar, denetle, oynat } from './oynatma.ts';
import type { Durum, Oynatma } from './oynatma.ts';
import { qrCoz } from './qr.ts';
import type {
  AgTuru, CihazVerisi, Islem, IslemDurumu, IslemGovdesi, IslemIstegi, IslemSonucu, RedKodu,
  SenkronSonucu, SunucuYaniti,
} from './tipler.ts';

export type Sonuc<T> = { tamam: true; deger: T } | { tamam: false; kod: RedKodu };

const red = (kod: RedKodu): { tamam: false; kod: RedKodu } => ({ tamam: false, kod });

export class Cihaz {
  readonly id: string;
  private alan: AlanModeli;

  // Cihaza ait; uygulama kapanınca değişmez (K10).
  ag: AgTuru = 'WIFI';
  pil = 100;

  acik = true;

  // Bellekte tutulan; uygulama kapanınca sıfırlanır (K10).
  hataSayisi = 0;
  sonrakiDeneme = 0;

  // Yerel veri tabanında tutulan; uygulama kapanınca korunur (K10).
  private veri: CihazVerisi;

  constructor(id: string, alan: AlanModeli, kayitli?: CihazVerisi) {
    this.id = id;
    this.alan = alan;
    this.veri = kayitli ?? { saat: 0, sayac: 0, bekleyen: [], bilinen: [] };
  }

  get saat(): number { return this.veri.saat; }
  get sayac(): number { return this.veri.sayac; }
  get bekleyen(): readonly Islem[] { return this.veri.bekleyen; }
  get bilinen(): readonly Islem[] { return this.veri.bilinen; }

  alanDegistir(alan: AlanModeli): void {
    this.alan = alan;
  }

  // ---------------------------------------------------------------- K6: yerel görünüm

  /**
   * Bilinen kayıt ile bekleyen işlemlerin birlikte oynatılması. Yanıtı kaybolan bir
   * gönderimden sonra aynı işlem iki listede birden bulunabilir; bir kez uygulanır.
   */
  yerelOynatma(): Oynatma {
    const tekil = new Map<string, Islem>();
    for (const i of this.veri.bilinen) tekil.set(i.islem_id, i);
    for (const i of this.veri.bekleyen) tekil.set(i.islem_id, i);
    return oynat([...tekil.values()], this.alan);
  }

  gorunum(): Durum {
    return this.yerelOynatma().durum;
  }

  /**
   * Cihazın bildiği tüm işlemler ve durumları (Bölüm 3): önce kayıttakiler toplam sırayla
   * (KABUL veya RED), sonra bekleyenler (YEREL).
   */
  islemler(): IslemDurumu[] {
    const bekleyenler = new Set(this.veri.bekleyen.map((i) => i.islem_id));
    const kayittaki = new Map(this.veri.bilinen.map((i) => [i.islem_id, i]));
    return [
      ...oynat(this.veri.bilinen, this.alan).sonuclar
        .filter((s) => !bekleyenler.has(s.islem_id))
        .map(({ islem_id, durum, kod }) => ({ islem: kayittaki.get(islem_id)!, durum, kod })),
      ...this.veri.bekleyen.map((islem) => ({ islem, durum: 'YEREL' as const })),
    ];
  }

  // ---------------------------------------------------------------- işlem kaydı

  /** K11 sırasıyla denetler. Geçerse kaydedilecek işlemi üretir, cihazı değiştirmez. */
  islemHazirla(istek: IslemIstegi): Sonuc<Islem> {
    if (!this.acik) return red('CIHAZ_KAPALI');

    let govde: IslemGovdesi;
    if (istek.tur === 'ODUNC' || istek.tur === 'IADE') {
      const ekipman = qrCoz(istek.qr);
      if (ekipman === null) return red('QR_GECERSIZ');
      govde = istek.tur === 'ODUNC'
        ? { tur: 'ODUNC', ekipman, kullanici: istek.kullanici }
        : { tur: 'IADE', ekipman };
    } else {
      if (!Number.isInteger(istek.adet) || istek.adet < 1) return red('GECERSIZ_DEGER');
      govde = {
        tur: istek.tur, malzeme: istek.malzeme, adet: istek.adet,
        ...(istek.kullanici !== undefined && { kullanici: istek.kullanici }),
      };
    }

    const kod = denetle(this.gorunum(), govde, this.alan);
    if (kod !== null) return red(kod);

    const islem: Islem = {
      islem_id: `${this.id}-${this.veri.sayac + 1}`,
      cihaz: this.id,
      saat: this.veri.saat + 1,
      ...govde,
    };
    return { tamam: true, deger: islem };
  }

  /** Hazırlanan işlemi kaydeder: işlem, saat ve sayaç birlikte değişir (K2, K10). */
  islemYaz(islem: Islem): void {
    this.veri = {
      ...this.veri,
      saat: islem.saat,
      sayac: this.veri.sayac + 1,
      bekleyen: [...this.veri.bekleyen, islem],
    };
  }

  // ---------------------------------------------------------------- senkronizasyon

  /** Şu an senkronizasyonu engelleyen ilk neden (K11). Durumu değiştirmez. */
  senkronEngeli(simdi: number): RedKodu | null {
    if (!this.acik) return 'CIHAZ_KAPALI';
    if (simdi < this.sonrakiDeneme) return 'ERKEN_DENEME';
    if (this.ag === 'YOK') return 'BAGLANTI_YOK';
    if (this.pil < this.alan.ayarlar.pil_esigi) return 'PIL_DUSUK';
    return null;
  }

  /** K7, 1. adım: kontrollerden geçerse gönderilecek işlemleri seçer. */
  senkronBaslat(simdi: number): Sonuc<Islem[]> {
    const engel = this.senkronEngeli(simdi);
    if (engel !== null) {
      if (engel === 'BAGLANTI_YOK') this.agHatasi(simdi);
      return red(engel);
    }
    const bekleyen = this.veri.bekleyen;
    return {
      tamam: true,
      deger: this.ag === 'MOBIL'
        ? bekleyen.slice(0, this.alan.ayarlar.mobil_paket)
        : [...bekleyen],
    };
  }

  /** K8: ağ hatası (BAGLANTI_YOK veya YANIT_KAYBI) sonrası üstel geri çekilme. */
  agHatasi(simdi: number): void {
    this.hataSayisi++;
    const { ilk_bekleme_sn, en_fazla_bekleme_sn } = this.alan.ayarlar;
    const bekleme = Math.min(ilk_bekleme_sn * 2 ** (this.hataSayisi - 1), en_fazla_bekleme_sn);
    this.sonrakiDeneme = simdi + bekleme;
  }

  /** K7, 4. adım: yanıt uygulandığında oluşacak veriyi ve sonucu hesaplar, cihazı değiştirmez. */
  senkronHesapla(yanit: SunucuYaniti): { veri: CihazVerisi; sonuc: SenkronSonucu } {
    const giden = new Set(yanit.sonuclar.map((s) => s.islem_id));
    const eskiBilinen = new Set(this.veri.bilinen.map((i) => i.islem_id));
    const veri: CihazVerisi = {
      saat: yanit.kayit.reduce((enBuyuk, i) => Math.max(enBuyuk, i.saat), this.veri.saat),
      sayac: this.veri.sayac,
      bekleyen: this.veri.bekleyen.filter((i) => !giden.has(i.islem_id)),
      bilinen: yanit.kayit,
    };
    const alinan = yanit.kayit.filter(
      (i) => i.cihaz !== this.id && !eskiBilinen.has(i.islem_id),
    ).length;
    return {
      veri,
      sonuc: {
        gonderilen: yanit.gonderilen,
        tekrar: yanit.tekrar,
        alinan,
        saat: veri.saat,
        kalan: veri.bekleyen.length,
        sonuclar: yanit.sonuclar,
        degisenler: yanit.degisenler,
      },
    };
  }

  /** Hesaplanan veriyi cihaza geçirir ve yeniden deneme durumunu sıfırlar. */
  senkronYaz(veri: CihazVerisi): void {
    this.veri = veri;
    this.yenidenDenemeyiSifirla();
  }

  /**
   * Bu yanıtla reddedildiği yeni öğrenilen işlemler (senkronYaz'dan ÖNCE çağrılır):
   *  - gönderilen ve sunucuda reddedilenler,
   *  - sunucunun bu senkronda geri aldıkları,
   *  - daha önceki bir senkronda KABUL bilinip bu arada geri alınmış olanlar.
   */
  geriAlinanlar(yanit: SunucuYaniti): IslemSonucu[] {
    const once = oynat(this.veri.bilinen, this.alan).sonuclar;
    const sonra = oynat(yanit.kayit, this.alan).sonuclar;
    const zatenRed = new Set(once.filter((s) => s.durum === 'RED').map((s) => s.islem_id));
    const aday = new Set(
      [...yanit.sonuclar, ...yanit.degisenler, ...degisenSonuclar(once, sonra)]
        .map((s) => s.islem_id),
    );
    return sonra.filter(
      (s) => s.durum === 'RED' && aday.has(s.islem_id) && !zatenRed.has(s.islem_id),
    );
  }

  // ---------------------------------------------------------------- K10: yaşam döngüsü

  kapat(): void {
    this.acik = false;
    this.yenidenDenemeyiSifirla();
  }

  ac(): void {
    this.acik = true;
  }

  private yenidenDenemeyiSifirla(): void {
    this.hataSayisi = 0;
    this.sonrakiDeneme = 0;
  }
}
