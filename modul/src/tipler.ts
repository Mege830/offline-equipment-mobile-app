// Modülün ortak tipleri. Alan adları dosya biçimleriyle (Bölüm 5) aynıdır.

export type AgTuru = 'WIFI' | 'MOBIL' | 'YOK';
export type IslemTuru = 'ODUNC' | 'IADE' | 'TUKET' | 'STOK_EKLE';

export type RedKodu =
  | 'BULUNAMADI'
  | 'GECERSIZ_DEGER'
  | 'ZAMAN_GERI'
  | 'ZATEN_ODUNCTE'
  | 'LIMIT_ASIMI'
  | 'ODUNCTE_DEGIL'
  | 'STOK_YETERSIZ'
  | 'BAGLANTI_YOK'
  | 'YANIT_KAYBI'
  | 'PIL_DUSUK'
  | 'ERKEN_DENEME'
  | 'QR_GECERSIZ'
  | 'CIHAZ_KAPALI'
  | 'UYGULAMA_KAPANDI';

// ---------------------------------------------------------------- başlangıç dosyası

export interface Ayarlar {
  pil_esigi: number;
  mobil_paket: number;
  ilk_bekleme_sn: number;
  en_fazla_bekleme_sn: number;
}
export interface Rol { en_fazla_ekipman: number }
export interface Kullanici { id: string; ad: string; rol: string }
export interface Ekipman { id: string; ad: string }
export interface Malzeme { id: string; ad: string; stok: number }
export interface CihazTanimi { id: string; no: number; ad: string }

export interface BaslangicDosyasi {
  ayarlar: Ayarlar;
  roller: Record<string, Rol>;
  kullanicilar: Kullanici[];
  ekipmanlar: Ekipman[];
  malzemeler: Malzeme[];
  cihazlar: CihazTanimi[];
}

// ---------------------------------------------------------------- işlem

/** İşlemin türe göre değişen kısmı: ne yapılmak isteniyor. */
export type IslemGovdesi =
  | { tur: 'ODUNC'; ekipman: string; kullanici: string }
  | { tur: 'IADE'; ekipman: string }
  | { tur: 'TUKET' | 'STOK_EKLE'; malzeme: string; adet: number; kullanici?: string };

/** Kaydedilmiş işlem: gövde + kimlik + mantıksal saat (K2). */
export type Islem = IslemGovdesi & { islem_id: string; cihaz: string; saat: number };

/** Kullanıcının isteği. Ekipman henüz çözülmemiş QR metniyle gelir (K9). */
export type IslemIstegi =
  | { tur: 'ODUNC'; qr: string; kullanici: string }
  | { tur: 'IADE'; qr: string }
  | { tur: 'TUKET' | 'STOK_EKLE'; malzeme: string; adet: number; kullanici?: string };

/** Sunucu kaydındaki bir işlemin sonucu. */
export interface IslemSonucu {
  islem_id: string;
  durum: 'KABUL' | 'RED';
  kod?: RedKodu;
}

/** Bir işlemin cihazda görünen durumu (Bölüm 3). */
export interface IslemDurumu {
  islem: Islem;
  durum: 'YEREL' | 'KABUL' | 'RED';
  kod?: RedKodu;
}

// ---------------------------------------------------------------- senkronizasyon

/** Sunucunun senkronizasyon yanıtı (K7, 2. ve 3. adım). */
export interface SunucuYaniti {
  gonderilen: number;
  tekrar: number;
  sonuclar: IslemSonucu[];
  degisenler: IslemSonucu[];
  /** Sunucu kaydının tamamı, toplam sırayla. */
  kayit: Islem[];
}

/** Başarılı senkronizasyonun cihazdaki sonucu (Bölüm 5, `senkron` alanları). */
export interface SenkronSonucu {
  gonderilen: number;
  tekrar: number;
  alinan: number;
  saat: number;
  kalan: number;
  sonuclar: IslemSonucu[];
  degisenler: IslemSonucu[];
}

/** Cihazın yerel veri tabanında tutulan verisi (K10). */
export interface CihazVerisi {
  saat: number;
  sayac: number;
  bekleyen: Islem[];
  bilinen: Islem[];
}
