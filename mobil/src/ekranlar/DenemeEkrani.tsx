// Deneme paneli: demoda ağ, pil, yanıt kaybı ve yazım sırasında kapanma buradan tetiklenir.

import Constants from 'expo-constants';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, View } from 'react-native';
import type { ReactNode } from 'react';
import type { AgTuru } from '../../../modul/src/index.ts';
import { Dugme, SecimCubugu, Yazi } from '../parcalar/Temel';
import { AG_ADI } from '../metinler';
import { olcu, renk, useGenis } from '../tema';
import { useUygulama } from '../uygulama';

export function DenemeEkrani() {
  const u = useUygulama();
  const genis = useGenis();
  const [tazeleme, setTazeleme] = useState<string | null>(null);
  const { pil_esigi, mobil_paket, ilk_bekleme_sn, en_fazla_bekleme_sn } = u.alan!.ayarlar;

  const tazele = async () => {
    setTazeleme('Sunucuya soruluyor...');
    setTazeleme((await u.baslangicTazele()) ? 'Güncel değerler yüklendi.' : 'Sunucuya ulaşılamadı.');
  };
  const sifirlaSor = () =>
    Alert.alert('Cihaz sıfırlansın mı?', 'Bu tabletteki bekleyen işlemler silinir.', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sıfırla', style: 'destructive', onPress: () => u.sifirla() },
    ]);

  return (
    <ScrollView contentContainerStyle={[s.ekran, genis && s.ekranGenis]}>
      <Bolum baslik="Ağ türü" not={u.sistemAg ? `Sistemde: ${AG_ADI[u.sistemAg]}` : undefined}>
        <SecimCubugu<AgTuru | null>
          secenekler={[
            { deger: null, metin: 'Sistem' },
            ...(['WIFI', 'MOBIL', 'YOK'] as const).map((ag) => ({ deger: ag, metin: AG_ADI[ag] })),
          ]}
          secili={u.elleAg}
          secince={(ag) => u.elleAgSec(ag)}
        />
      </Bolum>

      <Bolum baslik="Pil düzeyi" not={`Sistemde: %${u.sistemPil}, eşik: %${pil_esigi}`}>
        <SecimCubugu<number | null>
          secenekler={[
            { deger: null, metin: 'Sistem' },
            ...[...new Set([100, pil_esigi, pil_esigi - 1, 5])]
              .filter((p) => p >= 0)
              .map((p) => ({ deger: p, metin: `%${p}` })),
          ]}
          secili={u.ellePil}
          secince={(pil) => u.ellePilSec(pil)}
        />
      </Bolum>

      <Bolum baslik="Arıza tetikle">
        <Anahtar ad="Yanıt kaybı" not="Sıradaki senkronizasyonun yanıtı atılır" acik={u.yanitKaybi} degisince={(v) => u.anahtar('yanitKaybi', v)} />
        <Anahtar ad="Yazım sırasında kapanma" not="Sıradaki işlem yazılırken uygulama kapanır" acik={u.kapanma} degisince={(v) => u.anahtar('kapanma', v)} />
        <Anahtar ad="Kendiliğinden senkron" not="Engel kalkınca beklemeden denenir" acik={u.otomatik} degisince={(v) => u.anahtar('otomatik', v)} />
      </Bolum>

      <Bolum baslik="Cihaz">
        <Yazi bicim="kucuk">
          Saat {u.cihaz!.saat}, sayaç {u.cihaz!.sayac}, hata sayısı {u.cihaz!.hataSayisi}, sonraki deneme{' '}
          {u.kalanBekleme > 0 ? `${u.kalanBekleme} sn sonra` : 'hemen'}
        </Yazi>
        <Yazi bicim="kucuk">
          Mobil paket {mobil_paket}, ilk bekleme {ilk_bekleme_sn} sn, en fazla {en_fazla_bekleme_sn} sn
        </Yazi>
        <Yazi bicim="kucuk">Sunucu {u.sunucu}{tazeleme ? `  ${tazeleme}` : ''}</Yazi>
        <Yazi bicim="kucuk">Sürüm {Constants.expoConfig?.version}</Yazi>
        <View style={s.dugmeler}>
          <Dugme metin="Değerleri yenile" ikon="refresh" tur="ikincil" style={s.esnek} basinca={() => void tazele()} />
          <Dugme metin="Sıfırla" ikon="delete-outline" tur="tehlike" basinca={sifirlaSor} />
        </View>
      </Bolum>
    </ScrollView>
  );
}

function Bolum({ baslik, not, children }: { baslik: string; not?: string; children: ReactNode }) {
  return (
    <View style={s.bolum}>
      <View style={s.bolumUst}>
        <Yazi bicim="vurgu">{baslik}</Yazi>
        {not && <Yazi bicim="kucuk">{not}</Yazi>}
      </View>
      {children}
    </View>
  );
}

function Anahtar({ ad, not, acik, degisince }: {
  ad: string; not: string; acik: boolean; degisince: (acik: boolean) => void;
}) {
  return (
    <View style={s.anahtar}>
      <View style={s.esnek}>
        <Yazi>{ad}</Yazi>
        <Yazi bicim="kucuk">{not}</Yazi>
      </View>
      <Switch
        accessibilityLabel={ad}
        value={acik}
        onValueChange={degisince}
        trackColor={{ true: renk.birincil, false: '#C4CBD5' }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

const s = StyleSheet.create({
  esnek: { flex: 1 },
  ekran: { gap: 10, padding: olcu.bosluk },
  ekranGenis: { width: '100%', maxWidth: 680, alignSelf: 'center' },
  bolum: { gap: 8, padding: 12, borderRadius: olcu.kose, backgroundColor: renk.yuzey },
  bolumUst: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 },
  anahtar: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dugmeler: { flexDirection: 'row', gap: 10, marginTop: 4 },
});
