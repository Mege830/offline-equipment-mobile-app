// Sarf malzemesi: malzemeye ve kişiye dokun, adedi ayarla, "Kullan" ya da "Stok ekle".

import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Dugme, Ikon, Yazi } from '../parcalar/Temel';
import type { IkonAdi } from '../parcalar/Temel';
import { SonucKarti } from '../parcalar/Uyarilar';
import { olcu, renk, useGenis, yazi } from '../tema';
import { useUygulama } from '../uygulama';
import type { IslemYaniti } from '../uygulama';
import { islemYapVeTitret } from './EkipmanEkrani';

export function MalzemeEkrani() {
  const u = useUygulama();
  const genis = useGenis();
  const basik = useWindowDimensions().height < 500 && genis;
  const malzemeler = [...u.alan!.malzemeler.values()];
  const [secilen, setSecilen] = useState<string | null>(null);
  const [kullanici, setKullanici] = useState<string | null>(null);
  const [adet, setAdet] = useState(1);
  const [sonuc, setSonuc] = useState<IslemYaniti | null>(null);

  const secili = malzemeler.find((m) => m.id === secilen) ?? malzemeler[0];
  if (!secili) return <Yazi style={s.bos}>Başlangıç verisinde malzeme yok.</Yazi>;

  const kisi = u.alan!.kullanicilar.get(kullanici ?? '');
  const yereller = new Set(u.cihaz!.bekleyen.flatMap((i) => ('malzeme' in i ? [i.malzeme] : [])));
  const artir = (fark: number) => setAdet((a) => Math.max(0, a + fark));
  const yap = (tur: 'TUKET' | 'STOK_EKLE') => {
    if (!kisi) return;
    const yanit = islemYapVeTitret({ tur, kullanici: kisi.id, malzeme: secili.id, adet });
    setSonuc(yanit);
    if (yanit.tamam) setAdet(1);
  };

  return (
    <View style={[s.ekran, genis && s.yanYana]}>
      <ScrollView style={s.esnek} contentContainerStyle={[s.liste, basik && s.listeBasik]}>
        {basik && sonuc && <SonucKarti yanit={sonuc} />}
        {malzemeler.map((m) => {
          const bu = m.id === secili.id;
          return (
            <Pressable
              key={m.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: bu }}
              onPress={() => { setSecilen(m.id); setSonuc(null); }}
              style={[s.malzeme, basik && s.malzemeBasik, bu && s.malzemeSecili]}
            >
              <View style={s.esnek}>
                <Yazi bicim="vurgu" satir={1}>{m.ad}</Yazi>
                <Yazi bicim="kod">{m.id}</Yazi>
              </View>
              {yereller.has(m.id) && <Ikon ad="clock-outline" boy={16} renk={renk.yerel} />}
              <Yazi style={s.stok}>{u.gorunum.stok.get(m.id)}</Yazi>
              <Yazi bicim="kucuk">adet</Yazi>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={[s.panel, genis && s.panelGenis, basik && s.panelBasik]}>
        {!basik && sonuc && <SonucKarti yanit={sonuc} />}
        <ScrollView style={s.kisiListesi} contentContainerStyle={s.kisiler} accessibilityRole="radiogroup">
          {[...u.alan!.kullanicilar.values()].map((k) => {
            const bu = k.id === kisi?.id;
            return (
              <Pressable
                key={k.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: bu }}
                onPress={() => setKullanici(k.id)}
                style={[s.kisi, basik && s.kisiBasik, bu && s.malzemeSecili]}
              >
                <Yazi bicim={bu ? 'vurgu' : 'govde'} renk={bu ? renk.birincil : renk.murekkep} satir={1}>{k.ad}</Yazi>
              </Pressable>
            );
          })}
        </ScrollView>
        <View style={s.adetSatiri}>
          <Yazi bicim={basik ? 'vurgu' : 'baslik'} satir={2} style={s.esnek}>{secili.ad}</Yazi>
          <AdetDugmesi basik={basik} ikon="minus" anlami="Azalt" basinca={() => artir(-1)} />
          <View accessible accessibilityLabel={`Adet: ${adet}`}><Yazi style={s.adet}>{adet}</Yazi></View>
          <AdetDugmesi basik={basik} ikon="plus" anlami="Artır" basinca={() => artir(1)} />
        </View>
        {!kisi && !basik && <Yazi bicim="kucuk">İşlemi yapan kişiyi seçin.</Yazi>}
        <View style={s.dugmeler}>
          <Dugme metin="Stok ekle" ikon="tray-plus" tur="ikincil" pasif={!kisi} style={[s.esnek, basik && s.dugmeBasik]} basinca={() => yap('STOK_EKLE')} />
          <Dugme metin="Kullan" ikon="tray-minus" pasif={!kisi} style={[s.esnek, basik && s.dugmeBasik]} basinca={() => yap('TUKET')} />
        </View>
      </View>
    </View>
  );
}

function AdetDugmesi({ basik, ikon, anlami, basinca }: { basik: boolean; ikon: IkonAdi; anlami: string; basinca: () => void }) {
  const tekrar = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const birak = () => clearInterval(tekrar.current);
  useEffect(() => birak, []);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={anlami}
      onPress={basinca}
      onLongPress={() => { birak(); tekrar.current = setInterval(basinca, 120); }}
      onPressOut={birak}
      style={({ pressed }) => [s.adetDugmesi, basik && s.adetDugmesiBasik, pressed && { backgroundColor: renk.birincilZemin }]}
    >
      <Ikon ad={ikon} boy={24} renk={renk.birincil} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  esnek: { flex: 1 },
  bos: { padding: 24 },
  ekran: { flex: 1 },
  yanYana: { flexDirection: 'row' },
  liste: { gap: 8, padding: olcu.bosluk },
  malzeme: {
    flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 62, paddingHorizontal: 14,
    borderRadius: olcu.kose, borderWidth: 2, borderColor: 'transparent', backgroundColor: renk.yuzey,
  },
  listeBasik: { gap: 6, padding: 10 },
  malzemeBasik: { minHeight: 46, paddingVertical: 0 },
  malzemeSecili: { borderColor: renk.birincil, backgroundColor: renk.birincilZemin },
  stok: { fontFamily: yazi.kalin, fontSize: 26, lineHeight: 32, fontVariant: ['tabular-nums'] },
  panel: { gap: 12, padding: olcu.bosluk, backgroundColor: renk.yuzey, borderTopWidth: 1, borderTopColor: renk.cizgi },
  panelGenis: { flex: 1, justifyContent: 'center', borderTopWidth: 0, borderLeftWidth: 1, borderLeftColor: renk.cizgi },
  panelBasik: { gap: 6, paddingVertical: 8 },
  kisiListesi: { flexGrow: 0, flexShrink: 1 },
  kisiBasik: { minHeight: 36, flexBasis: '30%', paddingHorizontal: 4 },
  kisiler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kisi: {
    flexGrow: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12,
    borderRadius: olcu.kose, borderWidth: 2, borderColor: renk.cizgi, backgroundColor: renk.yuzey,
  },
  adetSatiri: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  adetDugmesi: {
    width: 52, height: 52, alignItems: 'center', justifyContent: 'center',
    borderRadius: olcu.kose, borderWidth: 1, borderColor: renk.cizgi,
  },
  adetDugmesiBasik: { height: 40 },
  dugmeBasik: { minHeight: 44 },
  adet: { width: 64, textAlign: 'center', fontFamily: yazi.kalin, fontSize: 24, lineHeight: 30, fontVariant: ['tabular-nums'] },
  dugmeler: { flexDirection: 'row', gap: 10 },
});
