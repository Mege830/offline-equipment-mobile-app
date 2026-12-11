// Renk, yazı ve ölçü değerleri. Ekranlar sabit değer yazmaz, buradan alır.

import { useWindowDimensions } from 'react-native';
import type { IslemDurumu } from '../../modul/src/index.ts';

export const renk = {
  zemin: '#F1F3F6',
  yuzey: '#FFFFFF',
  cizgi: '#DBE0E7',
  murekkep: '#121A26',
  murekkepAcik: '#243042',
  soluk: '#566373',
  koyuUstundeSoluk: '#A9B5C5',

  birincil: '#2347C5',
  birincilBasili: '#1A3699',
  birincilZemin: '#E7ECFC',

  // Durum renkleri yalnızca durum anlatmak için kullanılır.
  yerel: '#7F4C00',
  yerelZemin: '#FFEFCF',
  yerelDolu: '#F2AE2E',
  kabul: '#14613A',
  kabulZemin: '#DCF2E4',
  kabulDolu: '#2E9E5B',
  red: '#A01C1C',
  redZemin: '#FCE3E1',
  redDolu: '#D13438',
} as const;

export const yazi = {
  normal: 'IBMPlexSans_400Regular',
  orta: 'IBMPlexSans_500Medium',
  kalin: 'IBMPlexSans_600SemiBold',
  // İşlem numarası, QR metni ve hata kodları gibi kimlikler eş aralıklı yazılır.
  kod: 'IBMPlexMono_500Medium',
} as const;

export const olcu = { bosluk: 12, kose: 12, dokunma: 48 } as const;

export const DURUM_GORUNUMU: Record<
  IslemDurumu['durum'],
  { metin: string; aciklama: string; ikon: 'clock-outline' | 'check-circle' | 'close-circle'; renk: string; zemin: string }
> = {
  YEREL: { metin: 'YEREL', aciklama: 'Tablette kayıtlı, sunucuya gönderilmeyi bekliyor', ikon: 'clock-outline', renk: renk.yerel, zemin: renk.yerelZemin },
  KABUL: { metin: 'KABUL', aciklama: 'Sunucuda kabul edildi', ikon: 'check-circle', renk: renk.kabul, zemin: renk.kabulZemin },
  RED: { metin: 'RED', aciklama: 'Sunucuda reddedildi', ikon: 'close-circle', renk: renk.red, zemin: renk.redZemin },
};

/** Tablet ve yatay ekranda içerik iki sütuna ayrılır. */
export function useGenis(): boolean {
  return useWindowDimensions().width >= 700;
}
