// Sarf malzemesi: malzemeye ve kişiye dokun, adedi ayarla, "Kullan" ya da "Stok ekle".

import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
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
  const malzemeler = [...u.alan!.malzemeler.values()];
  const [secilen, setSecilen] = useState<string | null>(null);
  const [kullanici, setKullanici] = useState<string | null>(null);
  const [adet, setAdet] = useState('1');
  const [sonuc, setSonuc] = useState<IslemYaniti | null>(null);

  const secili = malzemeler.find((m) => m.id === secilen) ?? malzemeler[0];
  if (!secili) return <Yazi style={s.bos}>Başlangıç verisinde malzeme yok.</Yazi>;

  const kisi = u.alan!.kullanicilar.get(kullanici ?? '');
  const yereller = new Set(u.cihaz!.bekleyen.flatMap((i) => ('malzeme' in i ? [i.malzeme] : [])));
  const artir = (fark: number) => setAdet(String(Math.max(1, (Number(adet) || 0) + fark)));
  const yap = (tur: 'TUKET' | 'STOK_EKLE') => {
    if (!kisi) return;
    Keyboard.dismiss();
    const yanit = islemYapVeTitret({ tur, kullanici: kisi.id, malzeme: secili.id, adet: Number(adet.replace(',', '.')) });
    setSonuc(yanit);
    if (yanit.tamam) setAdet('1');
  };

  return (
    <View style={[s.ekran, genis && s.yanYana]}>
      <ScrollView style={s.esnek} contentContainerStyle={s.liste} keyboardShouldPersistTaps="handled">
        {malzemeler.map((m) => {
          const bu = m.id === secili.id;
          return (
            <Pressable
              key={m.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: bu }}
              onPress={() => { setSecilen(m.id); setSonuc(null); }}
              style={[s.malzeme, bu && s.malzemeSecili]}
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

      <View style={[s.panel, genis && s.panelGenis]}>
        {sonuc && <SonucKarti yanit={sonuc} />}
        <View style={s.kisiler} accessibilityRole="radiogroup">
          {[...u.alan!.kullanicilar.values()].map((k) => {
            const bu = k.id === kisi?.id;
            return (
              <Pressable
                key={k.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: bu }}
                onPress={() => setKullanici(k.id)}
                style={[s.kisi, bu && s.malzemeSecili]}
              >
                <Yazi bicim={bu ? 'vurgu' : 'govde'} renk={bu ? renk.birincil : renk.murekkep} satir={1}>{k.ad}</Yazi>
              </Pressable>
            );
          })}
        </View>
        <View style={s.adetSatiri}>
          <Yazi bicim="baslik" satir={2} style={s.esnek}>{secili.ad}</Yazi>
          <AdetDugmesi ikon="minus" anlami="Azalt" basinca={() => artir(-1)} />
          <TextInput
            value={adet}
            onChangeText={setAdet}
            keyboardType="numeric"
            selectTextOnFocus
            accessibilityLabel="Adet"
            style={s.adet}
          />
          <AdetDugmesi ikon="plus" anlami="Artır" basinca={() => artir(1)} />
        </View>
        {!kisi && <Yazi bicim="kucuk">İşlemi yapan kişiyi seçin.</Yazi>}
        <View style={s.dugmeler}>
          <Dugme metin="Stok ekle" ikon="tray-plus" tur="ikincil" pasif={!kisi} style={s.esnek} basinca={() => yap('STOK_EKLE')} />
          <Dugme metin="Kullan" ikon="tray-minus" pasif={!kisi} style={s.esnek} basinca={() => yap('TUKET')} />
        </View>
      </View>
    </View>
  );
}

function AdetDugmesi({ ikon, anlami, basinca }: { ikon: IkonAdi; anlami: string; basinca: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={anlami}
      onPress={basinca}
      style={({ pressed }) => [s.adetDugmesi, pressed && { backgroundColor: renk.birincilZemin }]}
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
  malzemeSecili: { borderColor: renk.birincil, backgroundColor: renk.birincilZemin },
  stok: { fontFamily: yazi.kalin, fontSize: 26, lineHeight: 32, fontVariant: ['tabular-nums'] },
  panel: { gap: 12, padding: olcu.bosluk, backgroundColor: renk.yuzey, borderTopWidth: 1, borderTopColor: renk.cizgi },
  panelGenis: { flex: 1, justifyContent: 'center', borderTopWidth: 0, borderLeftWidth: 1, borderLeftColor: renk.cizgi },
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
  adet: { width: 64, height: 52, padding: 0, textAlign: 'center', fontFamily: yazi.kalin, fontSize: 24, color: renk.murekkep },
  dugmeler: { flexDirection: 'row', gap: 10 },
});
