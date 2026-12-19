// Ekranda görünen Türkçe metinler. Kuralın kendisi değil, yalnızca açıklaması.

import type { AgTuru, AlanModeli, Islem, RedKodu } from '../../modul/src/index.ts';

export const KOD_ACIKLAMASI: Record<RedKodu, string> = {
  BULUNAMADI: 'Başlangıç verisinde böyle bir kayıt yok.',
  GECERSIZ_DEGER: 'Adet 1 veya daha büyük bir tam sayı olmalı.',
  ZAMAN_GERI: 'Zaman geri alınamaz.',
  ZATEN_ODUNCTE: 'Ekipman başka birinde, önce iade alınmalı.',
  LIMIT_ASIMI: 'Kullanıcı ödünç sınırına ulaşmış.',
  ODUNCTE_DEGIL: 'Ekipman zaten boşta.',
  STOK_YETERSIZ: 'Stokta bu kadar malzeme yok.',
  BAGLANTI_YOK: 'Bağlantı yok. İşlemler tablette bekliyor.',
  YANIT_KAYBI: 'Sunucudan yanıt alınamadı. İşlemler yeniden gönderilecek.',
  PIL_DUSUK: 'Pil düşük, senkronizasyon ertelendi.',
  ERKEN_DENEME: 'Yeniden deneme zamanı henüz gelmedi.',
  QR_GECERSIZ: 'QR kodu hatalı: biçim veya kontrol hanesi tutmuyor.',
  CIHAZ_KAPALI: 'Cihaz kapalı.',
  UYGULAMA_KAPANDI: 'Uygulama yazım sırasında kapandı, işlem kaydedilmedi.',
};

export const AG_ADI: Record<AgTuru, string> = { WIFI: 'Wi-Fi', MOBIL: 'Mobil', YOK: 'Yok' };

export function ekipmanAdi(alan: AlanModeli, id: string): string {
  return alan.ekipmanlar.get(id)?.ad ?? id;
}
export function kullaniciAdi(alan: AlanModeli, id: string): string {
  return alan.kullanicilar.get(id)?.ad ?? id;
}
export function malzemeAdi(alan: AlanModeli, id: string): string {
  return alan.malzemeler.get(id)?.ad ?? id;
}

/** İşlemin tek satırlık anlatımı. */
export function islemMetni(alan: AlanModeli, islem: Islem): string {
  const kisi = 'kullanici' in islem && islem.kullanici ? ` (${kullaniciAdi(alan, islem.kullanici)})` : '';
  switch (islem.tur) {
    case 'ODUNC':
      return `${ekipmanAdi(alan, islem.ekipman)} → ${kullaniciAdi(alan, islem.kullanici)}`;
    case 'IADE':
      return `${ekipmanAdi(alan, islem.ekipman)} iade alındı`;
    case 'TUKET':
      return `${malzemeAdi(alan, islem.malzeme)}: ${islem.adet} adet kullanıldı${kisi}`;
    case 'STOK_EKLE':
      return `${malzemeAdi(alan, islem.malzeme)}: ${islem.adet} adet eklendi${kisi}`;
  }
}
