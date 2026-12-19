// Yerel veri tabanı (K10). Uygulama kapansa da korunması gereken her şey burada tutulur.

import { openDatabaseSync } from 'expo-sqlite';
import type { CihazVerisi, Islem } from '../../modul/src/index.ts';

const db = openDatabaseSync('ekipman.db');

const ISLEM_SUTUNLARI = `
  sira      INTEGER PRIMARY KEY,
  islem_id  TEXT NOT NULL UNIQUE,
  cihaz     TEXT NOT NULL,
  saat      INTEGER NOT NULL,
  tur       TEXT NOT NULL,
  ekipman   TEXT,
  kullanici TEXT,
  malzeme   TEXT,
  adet      INTEGER`;

db.execSync(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = FULL;
  CREATE TABLE IF NOT EXISTS ayar (anahtar TEXT PRIMARY KEY, deger TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS cihaz (id TEXT PRIMARY KEY, saat INTEGER NOT NULL, sayac INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS bekleyen (${ISLEM_SUTUNLARI});
  CREATE TABLE IF NOT EXISTS bilinen (${ISLEM_SUTUNLARI});
`);

type Liste = 'bekleyen' | 'bilinen';

function islemEkle(liste: Liste, islem: Islem): void {
  const i: Islem & { ekipman?: string; kullanici?: string; malzeme?: string; adet?: number } = islem;
  db.runSync(
    `INSERT INTO ${liste} (islem_id, cihaz, saat, tur, ekipman, kullanici, malzeme, adet)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    i.islem_id, i.cihaz, i.saat, i.tur,
    i.ekipman ?? null, i.kullanici ?? null, i.malzeme ?? null, i.adet ?? null,
  );
}

function islemleriOku(liste: Liste): Islem[] {
  const satirlar = db.getAllSync<Record<string, unknown>>(`SELECT * FROM ${liste} ORDER BY sira`);
  return satirlar.map(({ sira, ...satir }) =>
    Object.fromEntries(Object.entries(satir).filter(([, deger]) => deger !== null)) as unknown as Islem);
}

// ---------------------------------------------------------------- cihaz verisi

export function cihazOku(): { id: string; veri: CihazVerisi } | null {
  const satir = db.getFirstSync<{ id: string; saat: number; sayac: number }>('SELECT * FROM cihaz');
  if (!satir) return null;
  return {
    id: satir.id,
    veri: {
      saat: satir.saat,
      sayac: satir.sayac,
      bekleyen: islemleriOku('bekleyen'),
      bilinen: islemleriOku('bilinen'),
    },
  };
}

/** Uygulamanın ilk kurulumu: seçilen cihazın satırını açar. */
export function cihazKur(id: string, ozet: { saat: number; sayac: number }): void {
  db.runSync('INSERT INTO cihaz (id, saat, sayac) VALUES (?, ?, ?)', id, ozet.saat, ozet.sayac);
}

/**
 * K10: işlem, saat ve sayaç tek bir atomik yazımla kaydedilir. `yazimSirasinda` deneme
 * panelinden gelir ve süreci tam ortada sonlandırır; COMMIT'e ulaşılmadığı için SQLite
 * yarım kalan yazımı geri alır.
 */
export function islemKaydet(islem: Islem, sayac: number, yazimSirasinda?: () => void): void {
  db.withTransactionSync(() => {
    islemEkle('bekleyen', islem);
    yazimSirasinda?.();
    db.runSync('UPDATE cihaz SET saat = ?, sayac = ?', islem.saat, sayac);
  });
}

/** K7, 4. adım: bekleyen liste, bilinen kayıt ve saat birlikte değişir. */
export function senkronKaydet(veri: CihazVerisi): void {
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM bekleyen');
    db.runSync('DELETE FROM bilinen');
    for (const islem of veri.bekleyen) islemEkle('bekleyen', islem);
    for (const islem of veri.bilinen) islemEkle('bilinen', islem);
    db.runSync('UPDATE cihaz SET saat = ?, sayac = ?', veri.saat, veri.sayac);
  });
}

/** Cihazı siler; uygulama ilk kurulum ekranına döner. */
export function sifirla(): void {
  db.withTransactionSync(() => {
    for (const tablo of ['cihaz', 'bekleyen', 'bilinen']) db.runSync(`DELETE FROM ${tablo}`);
    db.runSync(`DELETE FROM ayar WHERE anahtar <> 'sunucu'`);
  });
}

// ---------------------------------------------------------------- ayarlar

export type AyarAdi = 'sunucu' | 'baslangic' | 'elleAg' | 'ellePil' | 'yarimKalan';

export function ayarOku<T>(ad: AyarAdi): T | null {
  const satir = db.getFirstSync<{ deger: string }>('SELECT deger FROM ayar WHERE anahtar = ?', ad);
  return satir ? (JSON.parse(satir.deger) as T) : null;
}

export function ayarYaz(ad: AyarAdi, deger: unknown): void {
  if (deger === null) db.runSync('DELETE FROM ayar WHERE anahtar = ?', ad);
  else db.runSync('INSERT OR REPLACE INTO ayar (anahtar, deger) VALUES (?, ?)', ad, JSON.stringify(deger));
}
