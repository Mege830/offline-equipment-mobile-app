// Uygulamanın durumu. Modülü, yerel veri tabanını, sunucuyu ve işletim sistemini birbirine
// bağlar. Kural içermez: her karar modülden (Cihaz sınıfı) sorulur.

import * as Battery from 'expo-battery';
import * as Network from 'expo-network';
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { AlanModeli, Cihaz } from '../../modul/src/index.ts';
import type {
  AgTuru, BaslangicDosyasi, Durum, Islem, IslemDurumu, IslemIstegi, RedKodu, SenkronSonucu,
} from '../../modul/src/index.ts';
import * as depo from './depo';
import { baslangicAl, senkronGonder, varsayilanAdres } from './istemci';
import type { BaslangicYaniti } from './istemci';
import { KOD_ACIKLAMASI } from './metinler';
import { SurecSonlandi, sureciSonlandir } from './surec';

export type SonSenkron =
  | { tamam: true; an: Date; sonuc: SenkronSonucu }
  | { tamam: false; an: Date; kod: RedKodu };

export type IslemYaniti = { tamam: true; islem: Islem } | { tamam: false; kod: RedKodu };

export interface Bildirim { no: number; tur: 'tamam' | 'uyari' | 'hata'; baslik: string; metin: string }
export interface GeriAlinan { islem: Islem; kod: RedKodu }

/** Bekleme süreleri gerçek zamana göre, saniye cinsinden. */
const simdi = () => Date.now() / 1000;

class Uygulama {
  sunucu = depo.ayarOku<string>('sunucu') ?? varsayilanAdres();
  alan: AlanModeli | null = null;
  baslangic: BaslangicDosyasi | null = null;
  /** null ise henüz cihaz seçilmemiştir, kurulum ekranı gösterilir. */
  cihaz: Cihaz | null = null;

  // İşletim sisteminden okunan ve deneme panelinde elle girilen değerler.
  sistemAg: AgTuru | null = null;
  sistemPil = 100;
  elleAg = depo.ayarOku<AgTuru>('elleAg');
  ellePil = depo.ayarOku<number>('ellePil');

  // Deneme panelinin bir sonraki işlemi etkileyen anahtarları.
  yanitKaybi = false;
  kapanma = false;
  otomatik = true;

  senkronSuruyor = false;
  sonSenkron: SonSenkron | null = null;
  geriAlinanlar: GeriAlinan[] = [];
  bildirim: Bildirim | null = null;

  private dinleyiciler = new Set<() => void>();
  private surum = 0;
  private bildirimNo = 0;
  private onbellek: { gorunum: Durum; islemler: IslemDurumu[] } | null = null;
  private oncekiEngel: RedKodu | null = null;

  constructor() {
    const baslangic = depo.ayarOku<BaslangicDosyasi>('baslangic');
    const kayitli = depo.cihazOku();
    if (baslangic && kayitli) {
      this.baslangic = baslangic;
      this.alan = new AlanModeli(baslangic);
      this.cihaz = new Cihaz(kayitli.id, this.alan, kayitli.veri);
    }

    const yarimKalan = depo.ayarOku<string>('yarimKalan');
    if (yarimKalan) {
      depo.ayarYaz('yarimKalan', null);
      this.bildir('uyari', 'Uygulama yazım sırasında kapandı', `${yarimKalan} kaydedilmedi, önceki veriler korundu.`);
    }

    this.sistemiDinle();
    void this.baslangicTazele();
    setInterval(() => this.saatIlerledi(), 1000);
  }

  // ---------------------------------------------------------------- React bağlantısı

  abone = (dinleyici: () => void) => {
    this.dinleyiciler.add(dinleyici);
    return () => { this.dinleyiciler.delete(dinleyici); };
  };
  surumAl = () => this.surum;

  private degisti(): void {
    this.surum++;
    this.onbellek = null;
    for (const d of this.dinleyiciler) d();
  }

  private bildir(tur: Bildirim['tur'], baslik: string, metin: string): void {
    this.bildirim = { no: ++this.bildirimNo, tur, baslik, metin };
    this.degisti();
  }

  bildirimiKapat(): void {
    this.bildirim = null;
    this.degisti();
  }

  geriAlinanlariKapat(): void {
    this.geriAlinanlar = [];
    this.degisti();
  }

  // ---------------------------------------------------------------- ekranların okuduğu değerler

  private hesapla() {
    return (this.onbellek ??= {
      gorunum: this.cihaz!.gorunum(),
      islemler: this.cihaz!.islemler(),
    });
  }
  get gorunum(): Durum { return this.hesapla().gorunum; }
  get islemler(): IslemDurumu[] { return this.hesapla().islemler; }

  islemDurumu(islemId: string): IslemDurumu | undefined {
    return this.islemler.find((i) => i.islem.islem_id === islemId);
  }

  get kalanBekleme(): number {
    return Math.max(0, Math.ceil(this.cihaz!.sonrakiDeneme - simdi()));
  }

  // ---------------------------------------------------------------- kurulum

  async baglan(sunucu: string): Promise<BaslangicYaniti> {
    const yanit = await baslangicAl(sunucu);
    this.sunucu = sunucu;
    depo.ayarYaz('sunucu', sunucu);
    return yanit;
  }

  cihazSec(id: string, yanit: BaslangicYaniti): void {
    const ozet = yanit.ozetler[id] ?? { saat: 0, sayac: 0 };
    depo.ayarYaz('baslangic', yanit.baslangic);
    depo.cihazKur(id, ozet);
    this.baslangic = yanit.baslangic;
    this.alan = new AlanModeli(yanit.baslangic);
    this.cihaz = new Cihaz(id, this.alan, { ...ozet, bekleyen: [], bilinen: [] });
    this.oncekiEngel = null;
    this.ortamiUygula();
  }

  sifirla(): void {
    depo.sifirla();
    this.cihaz = null;
    this.alan = null;
    this.baslangic = null;
    this.elleAg = null;
    this.ellePil = null;
    this.yanitKaybi = false;
    this.kapanma = false;
    this.sonSenkron = null;
    this.geriAlinanlar = [];
    this.bildirim = null;
    this.degisti();
  }

  /** Sunucudaki başlangıç dosyası değiştiyse uygulama yeni değerlere geçer. */
  async baslangicTazele(): Promise<boolean> {
    if (!this.cihaz || this.etkinAg === 'YOK') return false;
    try {
      const { baslangic } = await baslangicAl(this.sunucu);
      if (JSON.stringify(baslangic) !== JSON.stringify(this.baslangic)) {
        depo.ayarYaz('baslangic', baslangic);
        this.baslangic = baslangic;
        this.alan = new AlanModeli(baslangic);
        this.cihaz?.alanDegistir(this.alan);
        this.bildir('tamam', 'Başlangıç verisi güncellendi', 'Sunucudaki yeni değerler geçerli.');
      }
      return true;
    } catch {
      return false; // sunucu yoksa eldeki değerlerle devam edilir
    }
  }

  // ---------------------------------------------------------------- işlem

  islemYap(istek: IslemIstegi): IslemYaniti {
    const cihaz = this.cihaz!;
    const hazir = cihaz.islemHazirla(istek);
    if (!hazir.tamam) return hazir;
    const islem = hazir.deger;
    try {
      if (this.kapanma) depo.ayarYaz('yarimKalan', islem.islem_id);
      depo.islemKaydet(islem, cihaz.sayac + 1, this.kapanma ? sureciSonlandir : undefined);
    } catch (hata) {
      if (!(hata instanceof SurecSonlandi)) throw hata;
      cihaz.kapat(); // Expo Go: ortam yeniden başlayana kadar cihaz kapalı sayılır
      this.degisti();
      return { tamam: false, kod: 'UYGULAMA_KAPANDI' };
    }
    cihaz.islemYaz(islem);
    this.degisti();
    return { tamam: true, islem };
  }

  // ---------------------------------------------------------------- senkronizasyon

  async senkron(): Promise<void> {
    const cihaz = this.cihaz;
    if (!cihaz || this.senkronSuruyor) return;
    this.senkronSuruyor = true;
    this.degisti();
    try {
      if (cihaz.senkronEngeli(simdi()) === null) await this.baslangicTazele();
      const giden = cihaz.senkronBaslat(simdi());
      if (giden.tamam) await this.gonder(cihaz, giden.deger);
      else this.senkronBasarisiz(giden.kod);
    } finally {
      this.senkronSuruyor = false;
      this.oncekiEngel = cihaz.senkronEngeli(simdi());
      this.degisti();
    }
  }

  private async gonder(cihaz: Cihaz, giden: Islem[]): Promise<void> {
    const yanitAtilacak = this.yanitKaybi;
    this.yanitKaybi = false;
    let yanit;
    try {
      yanit = await senkronGonder(this.sunucu, giden);
    } catch {
      yanit = null;
    }
    if (this.cihaz !== cihaz) return; // beklerken cihaz sıfırlandı
    if (yanit === null || yanitAtilacak) {
      cihaz.agHatasi(simdi());
      this.senkronBasarisiz('YANIT_KAYBI');
      return;
    }

    const reddedilenler = cihaz.geriAlinanlar(yanit);
    const { veri, sonuc } = cihaz.senkronHesapla(yanit);
    depo.senkronKaydet(veri);
    cihaz.senkronYaz(veri);

    const kayit = new Map(yanit.kayit.map((i) => [i.islem_id, i]));
    if (reddedilenler.length > 0) {
      this.geriAlinanlar = reddedilenler.map((r) => ({ islem: kayit.get(r.islem_id)!, kod: r.kod! }));
    }
    this.sonSenkron = { tamam: true, an: new Date(), sonuc };
    this.bildir('tamam', 'Senkronizasyon tamam',
      `Gönderilen ${sonuc.gonderilen}` + (sonuc.tekrar ? `, tekrar ${sonuc.tekrar}` : '') +
      `, alınan ${sonuc.alinan}, beklemede ${sonuc.kalan}`);
  }

  private senkronBasarisiz(kod: RedKodu): void {
    this.sonSenkron = { tamam: false, an: new Date(), kod };
    this.bildir('hata', kod, KOD_ACIKLAMASI[kod]);
  }

  // ---------------------------------------------------------------- ağ, pil ve zaman

  get etkinAg(): AgTuru { return this.elleAg ?? this.sistemAg ?? 'YOK'; }
  get etkinPil(): number { return this.ellePil ?? this.sistemPil; }

  elleAgSec(ag: AgTuru | null): void {
    this.elleAg = ag;
    depo.ayarYaz('elleAg', ag);
    this.ortamiUygula();
  }

  ellePilSec(pil: number | null): void {
    this.ellePil = pil;
    depo.ayarYaz('ellePil', pil);
    this.ortamiUygula();
  }

  anahtar(ad: 'yanitKaybi' | 'kapanma' | 'otomatik', acik: boolean): void {
    this[ad] = acik;
    this.degisti();
  }

  private sistemiDinle(): void {
    const agOku = (d: Network.NetworkState) => {
      this.sistemAg = !d.isConnected || d.type === Network.NetworkStateType.NONE
        ? 'YOK'
        : d.type === Network.NetworkStateType.CELLULAR ? 'MOBIL' : 'WIFI';
      this.ortamiUygula();
    };
    const pilOku = (duzey: number) => {
      if (duzey >= 0) this.sistemPil = Math.round(duzey * 100);
      this.ortamiUygula();
    };
    const hepsiniOku = () => {
      Network.getNetworkStateAsync().then(agOku, () => {});
      Battery.getBatteryLevelAsync().then(pilOku, () => {});
    };
    Network.addNetworkStateListener(agOku);
    Battery.addBatteryLevelListener((olay) => pilOku(olay.batteryLevel));
    setInterval(() => void Battery.getBatteryLevelAsync().then(pilOku, () => {}), 30_000);
    AppState.addEventListener('change', (durum) => {
      if (durum !== 'active') return;
      hepsiniOku();
      void this.baslangicTazele();
    });
    hepsiniOku();
  }

  private ortamiUygula(): void {
    const agBiliniyor = this.elleAg !== null || this.sistemAg !== null;
    if (this.cihaz && agBiliniyor) {
      this.cihaz.ag = this.etkinAg;
      this.cihaz.pil = this.etkinPil;
      this.engeliDenetle();
    }
    this.degisti();
  }

  private saatIlerledi(): void {
    if (!this.cihaz) return;
    const bekliyordu = this.oncekiEngel === 'ERKEN_DENEME';
    this.engeliDenetle();
    if (bekliyordu) this.degisti(); // durum satırındaki geri sayım
  }

  /**
   * Senkronizasyonu engelleyen neden (bağlantı yok, pil düşük, bekleme süresi) ortadan
   * kalktığı anda senkronizasyon kendiliğinden denenir.
   */
  private engeliDenetle(): void {
    if (this.senkronSuruyor) return;
    const engel = this.cihaz!.senkronEngeli(simdi());
    const kalkti = this.oncekiEngel !== null && engel === null;
    this.oncekiEngel = engel;
    if (kalkti && this.otomatik) void this.senkron();
  }
}

export const uygulama = new Uygulama();

/** Ekranların uygulama durumuna bağlanması: durum değiştikçe ekran yeniden çizilir. */
export function useUygulama(): Uygulama {
  useSyncExternalStore(uygulama.abone, uygulama.surumAl);
  return uygulama;
}
