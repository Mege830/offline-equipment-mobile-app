// K3 (toplam sıra), K4 (işlem kuralları) ve K5 (yeniden oynatma).

import type { AlanModeli } from './alan.ts';
import type { Islem, IslemGovdesi, IslemSonucu, RedKodu } from './tipler.ts';

/** Laboratuvarın bir andaki durumu. */
export interface Durum {
  /** ekipman -> elinde tutan kullanıcı, boştaysa null */
  ekipmanlar: Map<string, string | null>;
  /** malzeme -> kalan adet */
  stok: Map<string, number>;
}

export interface Oynatma {
  durum: Durum;
  /** Her işlemin sonucu, toplam sırayla. */
  sonuclar: IslemSonucu[];
}

export function baslangicDurumu(alan: AlanModeli): Durum {
  return {
    ekipmanlar: new Map([...alan.ekipmanlar.keys()].map((id) => [id, null])),
    stok: new Map([...alan.malzemeler.values()].map((m) => [m.id, m.stok])),
  };
}

/** K3: önce küçük saat, saat eşitse küçük cihaz numarası. */
export function sirala(islemler: readonly Islem[], alan: AlanModeli): Islem[] {
  return [...islemler].sort(
    (a, b) => a.saat - b.saat || alan.cihazNo(a.cihaz) - alan.cihazNo(b.cihaz),
  );
}

/** Kullanıcının elindeki ekipman sayısı. */
export function eldeki(durum: Durum, kullanici: string): number {
  let adet = 0;
  for (const sahip of durum.ekipmanlar.values()) if (sahip === kullanici) adet++;
  return adet;
}

/** K4: işlem bu durumda uygulanabilir mi? Uygulanabilirse null, değilse ilk hatanın kodu. */
export function denetle(durum: Durum, islem: IslemGovdesi, alan: AlanModeli): RedKodu | null {
  switch (islem.tur) {
    case 'ODUNC': {
      const kullanici = alan.kullanicilar.get(islem.kullanici);
      if (!alan.ekipmanlar.has(islem.ekipman) || !kullanici) return 'BULUNAMADI';
      if (durum.ekipmanlar.get(islem.ekipman) !== null) return 'ZATEN_ODUNCTE';
      if (eldeki(durum, kullanici.id) >= alan.oduncSiniri(kullanici)) return 'LIMIT_ASIMI';
      return null;
    }
    case 'IADE':
      if (!alan.ekipmanlar.has(islem.ekipman)) return 'BULUNAMADI';
      if (durum.ekipmanlar.get(islem.ekipman) === null) return 'ODUNCTE_DEGIL';
      return null;
    case 'TUKET':
      if (!alan.malzemeler.has(islem.malzeme)) return 'BULUNAMADI';
      if (durum.stok.get(islem.malzeme)! < islem.adet) return 'STOK_YETERSIZ';
      return null;
    case 'STOK_EKLE':
      return alan.malzemeler.has(islem.malzeme) ? null : 'BULUNAMADI';
  }
}

/** K4: denetimden geçmiş işlemi duruma uygular. */
function uygula(durum: Durum, islem: IslemGovdesi): void {
  switch (islem.tur) {
    case 'ODUNC':
      durum.ekipmanlar.set(islem.ekipman, islem.kullanici);
      break;
    case 'IADE':
      durum.ekipmanlar.set(islem.ekipman, null);
      break;
    case 'TUKET':
      durum.stok.set(islem.malzeme, durum.stok.get(islem.malzeme)! - islem.adet);
      break;
    case 'STOK_EKLE':
      durum.stok.set(islem.malzeme, durum.stok.get(islem.malzeme)! + islem.adet);
      break;
  }
}

/** K5: başlangıç durumundan başlayıp tüm işlemleri toplam sırayla uygular. */
export function oynat(islemler: readonly Islem[], alan: AlanModeli): Oynatma {
  const durum = baslangicDurumu(alan);
  const sonuclar: IslemSonucu[] = [];
  for (const islem of sirala(islemler, alan)) {
    const kod = denetle(durum, islem, alan);
    if (kod === null) {
      uygula(durum, islem);
      sonuclar.push({ islem_id: islem.islem_id, durum: 'KABUL' });
    } else {
      sonuclar.push({ islem_id: islem.islem_id, durum: 'RED', kod });
    }
  }
  return { durum, sonuclar };
}

/** İki oynatma arasında durumu veya kodu değişen işlemler (ikincinin sırasıyla). */
export function degisenSonuclar(
  once: readonly IslemSonucu[],
  sonra: readonly IslemSonucu[],
): IslemSonucu[] {
  const eski = new Map(once.map((s) => [s.islem_id, s]));
  return sonra.filter((yeni) => {
    const e = eski.get(yeni.islem_id);
    return e !== undefined && (e.durum !== yeni.durum || e.kod !== yeni.kod);
  });
}
