// Her ekranın üstünde duran durum satırı: cihaz, ağ, pil, bekleyen işlem ve senkron düğmesi.

import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import type { AgTuru } from '../../../modul/src/index.ts';
import { AG_ADI } from '../metinler';
import { renk } from '../tema';
import { useUygulama } from '../uygulama';
import { Ikon, Yazi } from './Temel';
import type { IkonAdi } from './Temel';

const AG_IKONU: Record<AgTuru, IkonAdi> = { WIFI: 'wifi', MOBIL: 'signal', YOK: 'wifi-off' };

function pilIkonu(pil: number): IkonAdi {
  if (pil >= 95) return 'battery';
  if (pil < 10) return 'battery-outline';
  return `battery-${Math.floor(pil / 10) * 10}` as IkonAdi;
}

function Deger({ ikon, metin, anlami, uyari = false }: {
  ikon: IkonAdi; metin: string; anlami: string; uyari?: boolean;
}) {
  const r = uyari ? renk.yerelDolu : '#FFFFFF';
  return (
    <View style={s.deger} accessible accessibilityLabel={`${anlami}: ${metin}`}>
      <Ikon ad={ikon} boy={17} renk={r} />
      <Yazi bicim="vurgu" renk={r} satir={1} style={s.degerYazi}>{metin}</Yazi>
    </View>
  );
}

export function DurumSatiri() {
  const u = useUygulama();
  const cihaz = u.cihaz!;
  const bekleyen = cihaz.bekleyen.length;
  const bekleme = u.kalanBekleme;
  return (
    <View style={s.satir}>
      <View style={s.cihaz}><Yazi bicim="kod" renk={renk.murekkep}>{cihaz.id}</Yazi></View>
      <Deger ikon={AG_IKONU[u.etkinAg]} metin={AG_ADI[u.etkinAg]} anlami="Ağ" uyari={u.etkinAg === 'YOK'} />
      <Deger ikon={pilIkonu(u.etkinPil)} metin={`%${u.etkinPil}`} anlami="Pil" uyari={u.etkinPil < u.alan!.ayarlar.pil_esigi} />
      <Deger ikon="tray-arrow-up" metin={String(bekleyen)} anlami="Bekleyen işlem" uyari={bekleyen > 0} />
      <View style={s.esnek} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Senkronize et"
        disabled={u.senkronSuruyor}
        onPress={() => void u.senkron()}
        style={({ pressed }) => [s.senkron, pressed && { backgroundColor: renk.birincilBasili }]}
      >
        {u.senkronSuruyor
          ? <ActivityIndicator size={18} color="#FFFFFF" />
          : <Ikon ad={bekleme > 0 ? 'timer-sand' : 'sync'} boy={18} renk="#FFFFFF" />}
        <Yazi bicim="vurgu" renk="#FFFFFF" satir={1}>{bekleme > 0 ? `${bekleme} sn` : 'Senkron'}</Yazi>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  satir: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: renk.murekkep },
  cihaz: { backgroundColor: '#FFFFFF', borderRadius: 5, paddingHorizontal: 6, paddingVertical: 1 },
  deger: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  degerYazi: { fontSize: 14 },
  esnek: { flex: 1 },
  senkron: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44, minWidth: 96, paddingHorizontal: 12, borderRadius: 10, backgroundColor: renk.birincil },
});
