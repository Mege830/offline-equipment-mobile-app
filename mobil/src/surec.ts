// Deneme paneli: uygulamanın kendi sürecini sonlandırması.

import { reloadAppAsync, requireOptionalNativeModule } from 'expo';
import { DevSettings } from 'react-native';

// modules/surec klasöründeki yerel kod. Kendi derlememizde (APK) vardır, Expo Go'da yoktur.
const yerel = requireOptionalNativeModule<{ sonlandir(): void }>('Surec');

export const surecGercektenSonlanir = yerel !== null;

/**
 * APK'da işletim sistemi süreci burada, bu satırda öldürür.
 * Expo Go'da süreç Expo Go'ya ait olduğu için JavaScript ortamı baştan başlatılır; fırlatılan
 * hata açık veri tabanı işleminin tamamlanmasını engeller.
 */
export function sureciSonlandir(): never {
  yerel?.sonlandir();
  if (__DEV__) DevSettings.reload('Deneme paneli: yazım sırasında kapanma');
  else void reloadAppAsync('Deneme paneli: yazım sırasında kapanma');
  throw new SurecSonlandi();
}

export class SurecSonlandi extends Error {}
