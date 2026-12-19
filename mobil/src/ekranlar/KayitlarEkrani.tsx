// İşlem kayıtları ve son senkronizasyonun sonucu.

import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import type { IslemDurumu, IslemTuru } from '../../../modul/src/index.ts';
import { DurumEtiketi, Ikon, SecimCubugu, Yazi } from '../parcalar/Temel';
import type { IkonAdi } from '../parcalar/Temel';
import { islemMetni, KOD_ACIKLAMASI } from '../metinler';
import { olcu, renk, useGenis, yazi } from '../tema';
import { useUygulama } from '../uygulama';

const TUR_IKONU: Record<IslemTuru, IkonAdi> = {
  ODUNC: 'arrow-top-right', IADE: 'keyboard-return', TUKET: 'tray-minus', STOK_EKLE: 'tray-plus',
};

export function KayitlarEkrani() {
  const u = useUygulama();
  const genis = useGenis();
  const [yalnizBu, setYalnizBu] = useState(false);
  // En yeni işlem en üstte: önce bekleyenler, sonra kayıt (toplam sıranın tersi).
  const liste = [...u.islemler].reverse().filter((i) => !yalnizBu || i.islem.cihaz === u.cihaz!.id);
  return (
    <View style={[s.ekran, genis && s.yanYana]}>
      <View style={[s.ust, genis && s.ustGenis]}>
        <SenkronOzeti />
        <SecimCubugu
          secenekler={[{ deger: false, metin: 'Tüm tabletler' }, { deger: true, metin: `Yalnız ${u.cihaz!.id}` }]}
          secili={yalnizBu}
          secince={setYalnizBu}
        />
      </View>
      <FlatList
        style={s.esnek}
        contentContainerStyle={s.liste}
        data={liste}
        keyExtractor={(i) => i.islem.islem_id}
        renderItem={({ item }) => <Kayit kayit={item} />}
        ListEmptyComponent={
          <Yazi bicim="kucuk" style={s.bos}>Henüz işlem yok. İlk işlem Ekipman sekmesinde QR okutularak yapılır.</Yazi>
        }
      />
    </View>
  );
}

function SenkronOzeti() {
  const son = useUygulama().sonSenkron;
  if (!son) return <Yazi bicim="kucuk" style={s.ozetBos}>Uygulama açıldığından beri senkronizasyon yapılmadı.</Yazi>;
  const an = son.an.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  if (!son.tamam) {
    return (
      <View style={[s.ozet, { backgroundColor: renk.redZemin }]}>
        <Yazi bicim="kod" renk={renk.red}>{son.kod}  {an}</Yazi>
        <Yazi bicim="kucuk" renk={renk.red}>{KOD_ACIKLAMASI[son.kod]}</Yazi>
      </View>
    );
  }
  const { gonderilen, tekrar, alinan, kalan, saat } = son.sonuc;
  return (
    <View style={s.ozet}>
      <Yazi bicim="kucuk">Son senkronizasyon {an}, saat {saat}</Yazi>
      <View style={s.sayilar}>
        <Sayi deger={gonderilen} ad="gönderilen" />
        <Sayi deger={tekrar} ad="tekrar" />
        <Sayi deger={alinan} ad="alınan" />
        <Sayi deger={kalan} ad="beklemede" vurgulu={kalan > 0} />
      </View>
    </View>
  );
}

function Sayi({ deger, ad, vurgulu = false }: { deger: number; ad: string; vurgulu?: boolean }) {
  return (
    <View style={s.esnek}>
      <Yazi style={s.sayi} renk={vurgulu ? renk.yerel : renk.murekkep}>{deger}</Yazi>
      <Yazi bicim="kucuk" satir={1}>{ad}</Yazi>
    </View>
  );
}

function Kayit({ kayit: { islem, durum, kod } }: { kayit: IslemDurumu }) {
  const u = useUygulama();
  return (
    <View style={s.kayit}>
      <Ikon ad={TUR_IKONU[islem.tur]} boy={20} renk={renk.soluk} />
      <View style={s.esnek}>
        <Yazi satir={2} style={durum === 'RED' && s.gecersiz}>{islemMetni(u.alan!, islem)}</Yazi>
        <Yazi bicim="kod" satir={1}>
          {islem.islem_id} · saat {islem.saat}
          {kod && <Yazi bicim="kod" renk={renk.red}> · {kod}</Yazi>}
        </Yazi>
      </View>
      <DurumEtiketi durum={durum} />
    </View>
  );
}

const s = StyleSheet.create({
  esnek: { flex: 1 },
  ekran: { flex: 1 },
  yanYana: { flexDirection: 'row' },
  ust: { gap: 10, padding: olcu.bosluk, paddingBottom: 0 },
  ustGenis: { width: 320 },
  ozet: { gap: 4, padding: 12, borderRadius: olcu.kose, backgroundColor: renk.yuzey },
  ozetBos: { paddingVertical: 4 },
  sayilar: { flexDirection: 'row' },
  sayi: { fontFamily: yazi.kalin, fontSize: 24, lineHeight: 30, fontVariant: ['tabular-nums'] },
  liste: { gap: 6, padding: olcu.bosluk },
  kayit: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: olcu.kose, backgroundColor: renk.yuzey,
  },
  gecersiz: { textDecorationLine: 'line-through', color: renk.soluk },
  bos: { padding: 24, textAlign: 'center' },
});
