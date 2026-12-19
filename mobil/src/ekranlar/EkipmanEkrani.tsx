// Ödünç verme ve iade. Akış: "QR okut" -> tam ekran kamera kod sabit kalınca okuyup kapanır -> kişiye dokun (ödünç) ya da "İade al"a dokun.
// Ekipmanın durumuna göre doğru sekme kendiliğinden açılır. Diğer sekme de seçilebilir;
// işlemin geçerli olup olmadığına ekran değil modül karar verir.

import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { eldeki, qrCoz } from '../../../modul/src/index.ts';
import type { IslemIstegi } from '../../../modul/src/index.ts';
import { QrOkuyucu } from '../parcalar/QrOkuyucu';
import { Dugme, Ikon, SecimCubugu, Yazi } from '../parcalar/Temel';
import { SonucKarti } from '../parcalar/Uyarilar';
import { ekipmanAdi, kullaniciAdi } from '../metinler';
import { olcu, renk, useGenis } from '../tema';
import { uygulama, useUygulama } from '../uygulama';
import type { IslemYaniti } from '../uygulama';

type Tur = 'ODUNC' | 'IADE';

/** İşlemi yapar ve sonucu titreşimle de bildirir. */
export function islemYapVeTitret(istek: IslemIstegi): IslemYaniti {
  const yanit = uygulama.islemYap(istek);
  void Haptics.notificationAsync(
    yanit.tamam ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
  );
  return yanit;
}

export function EkipmanEkrani() {
  const u = useUygulama();
  const genis = useGenis();
  const [secili, setSecili] = useState<{ qr: string; ekipman: string; tur: Tur } | null>(null);
  const [sonuc, setSonuc] = useState<IslemYaniti | null>(null);
  const [okuyor, setOkuyor] = useState(false);

  // Android geri tuşu açık işlem panelini kapatır.
  useEffect(() => {
    if (!secili) return;
    const dinleyici = BackHandler.addEventListener('hardwareBackPress', () => {
      setSecili(null);
      return true;
    });
    return () => dinleyici.remove();
  }, [secili]);

  const ekipmanBul = (qr: string) => {
    const ekipman = qrCoz(qr);
    return ekipman !== null && u.alan!.ekipmanlar.has(ekipman) ? ekipman : null;
  };
  const tani = (qr: string) => {
    const ekipman = ekipmanBul(qr);
    return ekipman === null ? null : ekipmanAdi(u.alan!, ekipman);
  };

  const okundu = (qr: string) => {
    setOkuyor(false);
    const ekipman = ekipmanBul(qr);
    if (ekipman === null) {
      // Geçersiz ya da kayıtsız kod: hangi hata olduğunu modül söyler.
      setSecili(null);
      setSonuc(islemYapVeTitret({ tur: 'IADE', qr }));
      return;
    }
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSecili({ qr, ekipman, tur: u.gorunum.ekipmanlar.get(ekipman) ? 'IADE' : 'ODUNC' });
    setSonuc(null);
  };

  const yap = (istek: IslemIstegi) => {
    const yanit = islemYapVeTitret(istek);
    setSonuc(yanit);
    if (yanit.tamam) setSecili(null);
  };

  return (
    <View style={[s.ekran, genis && s.yanYana]}>
      {genis && <View style={s.esnek}><EkipmanListesi /></View>}
      <View style={s.islem}>
        {sonuc && <SonucKarti yanit={sonuc} />}
        {secili && (
          <IslemPaneli {...secili} turSec={(tur) => { setSecili({ ...secili, tur }); setSonuc(null); }} yap={yap} kapat={() => setSecili(null)} />
        )}
        {!secili && !genis && <View style={s.esnek}><EkipmanListesi /></View>}
        {!secili && (
          <Dugme metin="QR okut" ikon="qrcode-scan" style={s.okut} basinca={() => { setSonuc(null); setOkuyor(true); }} />
        )}
      </View>
      {okuyor && <QrOkuyucu tani={tani} okununca={okundu} kapat={() => setOkuyor(false)} />}
    </View>
  );
}

function IslemPaneli({ qr, ekipman, tur, turSec, yap, kapat }: {
  qr: string; ekipman: string; tur: Tur;
  turSec: (tur: Tur) => void; yap: (istek: IslemIstegi) => void; kapat: () => void;
}) {
  const u = useUygulama();
  const alan = u.alan!;
  const durum = u.gorunum;
  const sahip = durum.ekipmanlar.get(ekipman) ?? null;
  return (
    <View style={s.panel}>
      <View style={s.panelUst}>
        <View style={s.esnek}>
          <Yazi bicim="baslik" satir={1}>{ekipmanAdi(alan, ekipman)}</Yazi>
          <Yazi bicim="kucuk">
            <Yazi bicim="kod">{ekipman}</Yazi>
            {sahip ? `  ${kullaniciAdi(alan, sahip)} adlı kullanıcıda` : '  Boşta'}
          </Yazi>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Vazgeç" hitSlop={8} onPress={kapat} style={s.kapat}>
          <Ikon ad="close" boy={24} renk={renk.soluk} />
        </Pressable>
      </View>

      <SecimCubugu<Tur>
        secenekler={[{ deger: 'ODUNC', metin: 'Ödünç ver' }, { deger: 'IADE', metin: 'İade al' }]}
        secili={tur}
        secince={turSec}
      />

      {tur === 'IADE' ? (
        <Dugme metin="İade al" ikon="keyboard-return" style={s.iade} basinca={() => yap({ tur: 'IADE', qr })} />
      ) : (
        <ScrollView contentContainerStyle={s.kisiler} keyboardShouldPersistTaps="handled">
          {[...alan.kullanicilar.values()].map((k) => (
            <Pressable
              key={k.id}
              accessibilityRole="button"
              accessibilityLabel={`${k.ad} adlı kullanıcıya ödünç ver`}
              onPress={() => yap({ tur: 'ODUNC', qr, kullanici: k.id })}
              style={({ pressed }) => [s.kisi, pressed && s.kisiBasili]}
            >
              <Yazi bicim="vurgu" satir={1}>{k.ad}</Yazi>
              <Yazi bicim="kucuk" satir={1}>Elinde {eldeki(durum, k.id)} / {alan.oduncSiniri(k)}</Yazi>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

/** Okutma beklenirken ekipmanların yerel görünümdeki durumu. */
function EkipmanListesi() {
  const u = useUygulama();
  const alan = u.alan!;
  const yereller = new Set(
    u.cihaz!.bekleyen.flatMap((i) => ('ekipman' in i ? [i.ekipman] : [])),
  );
  return (
    <ScrollView style={s.liste}>
      {[...u.gorunum.ekipmanlar].map(([id, sahip], sira) => (
        <View key={id} style={[s.satir, sira > 0 && s.ayrac]}>
          <Yazi bicim="kod" style={s.satirKod}>{id}</Yazi>
          <Yazi satir={1} style={s.esnek}>{ekipmanAdi(alan, id)}</Yazi>
          {yereller.has(id) && <Ikon ad="clock-outline" boy={16} renk={renk.yerel} />}
          <Yazi bicim={sahip ? 'vurgu' : 'kucuk'} satir={1}>{sahip ? kullaniciAdi(alan, sahip) : 'Boşta'}</Yazi>
        </View>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  esnek: { flex: 1 },
  ekran: { flex: 1, gap: olcu.bosluk, padding: olcu.bosluk },
  yanYana: { flexDirection: 'row' },
  islem: { flex: 1, gap: 10 },
  okut: { minHeight: 64 },
  panel: { flex: 1, gap: 10 },
  panelUst: { flexDirection: 'row', alignItems: 'center' },
  kapat: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  iade: { minHeight: 64 },
  kisiler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kisi: {
    flexGrow: 1, flexBasis: '46%', minHeight: 64, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: olcu.kose, borderWidth: 1, borderColor: renk.cizgi, backgroundColor: renk.yuzey,
  },
  kisiBasili: { backgroundColor: renk.birincilZemin, borderColor: renk.birincil },
  liste: { flexGrow: 0, borderRadius: olcu.kose, backgroundColor: renk.yuzey },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 14 },
  satirKod: { minWidth: 28 },
  ayrac: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: renk.cizgi },
});
