// Sunucuyla konuşan tek yer.

import Constants from 'expo-constants';
import type { BaslangicDosyasi, Islem, SunucuYaniti } from '../../modul/src/index.ts';

export interface BaslangicYaniti {
  baslangic: BaslangicDosyasi;
  /** Her cihazın sunucu kaydındaki son saati ve sayacı. */
  ozetler: Record<string, { saat: number; sayac: number }>;
}

/** Geliştirme sırasında Expo'nun çalıştığı bilgisayar sunucuyu da çalıştırır. */
export function varsayilanAdres(): string {
  const bilgisayar = Constants.expoConfig?.hostUri?.split(':')[0];
  return `http://${bilgisayar ?? '192.168.1.10'}:4000`;
}

async function istek<T>(adres: string, sureMs: number, secenek?: RequestInit): Promise<T> {
  const iptal = new AbortController();
  const sayac = setTimeout(() => iptal.abort(), sureMs);
  try {
    const yanit = await fetch(adres, { ...secenek, signal: iptal.signal });
    if (!yanit.ok) throw new Error(`Sunucu ${yanit.status} döndürdü`);
    return (await yanit.json()) as T;
  } finally {
    clearTimeout(sayac);
  }
}

export function baslangicAl(sunucu: string): Promise<BaslangicYaniti> {
  return istek(`${sunucu}/baslangic`, 4000);
}

export function senkronGonder(sunucu: string, islemler: Islem[]): Promise<SunucuYaniti> {
  return istek(`${sunucu}/senkron`, 8000, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ islemler }),
  });
}
