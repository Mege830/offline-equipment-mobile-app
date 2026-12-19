// Her ekranın üstünde duran durum satırı: cihaz, ağ, pil, bekleyen işlem ve senkron düğmesi.

import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { AG_ADI } from '../metinler';
import { renk } from '../tema';
import { useUygulama } from '../uygulama';
import { Ikon, Yazi } from './Temel';

function Deger({ ad, metin, uyari = false }: { ad: string; metin: string; uyari?: boolean }) {
  return (
    <View accessible accessibilityLabel={`${ad}: ${metin}`}>
      <Yazi bicim="kucuk" renk={renk.koyuUstundeSoluk} satir={1} style={s.ad}>{ad}</Yazi>
      <Yazi bicim="vurgu" renk={uyari ? renk.yerelDolu : '#FFFFFF'} satir={1}>{metin}</Yazi>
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
      <Deger ad="Ağ" metin={AG_ADI[u.etkinAg]} uyari={u.etkinAg === 'YOK'} />
      <Deger ad="Pil" metin={`%${u.etkinPil}`} uyari={u.etkinPil < u.alan!.ayarlar.pil_esigi} />
      <Deger ad="Bekleyen" metin={String(bekleyen)} uyari={bekleyen > 0} />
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
  satir: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: renk.murekkep },
  cihaz: { backgroundColor: '#FFFFFF', borderRadius: 5, paddingHorizontal: 6, paddingVertical: 1 },
  ad: { fontSize: 12, lineHeight: 15 },
  esnek: { flex: 1 },
  senkron: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44, minWidth: 96, paddingHorizontal: 12, borderRadius: 10, backgroundColor: renk.birincil },
});
