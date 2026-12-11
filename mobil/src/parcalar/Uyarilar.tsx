// Senkronizasyon sonucu şeridi, geri alınan işlem uyarısı ve işlem sonucu kartı.

import { useEffect } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { IslemYaniti } from '../uygulama';
import { useUygulama } from '../uygulama';
import { islemMetni, KOD_ACIKLAMASI } from '../metinler';
import { DURUM_GORUNUMU, olcu, renk } from '../tema';
import { Dugme, Ikon, Yazi } from './Temel';

const BILDIRIM_GORUNUMU = {
  tamam: { ikon: 'check-circle', renk: renk.kabul, zemin: renk.kabulZemin },
  uyari: { ikon: 'alert', renk: renk.yerel, zemin: renk.yerelZemin },
  hata: { ikon: 'alert-circle', renk: renk.red, zemin: renk.redZemin },
} as const;

/** Durum satırının hemen altında birkaç saniye görünen sonuç şeridi. Dokununca kapanır. */
export function BildirimSeridi() {
  const u = useUygulama();
  const b = u.bildirim;
  useEffect(() => {
    if (!b) return;
    const sayac = setTimeout(() => u.bildirimiKapat(), 6000);
    return () => clearTimeout(sayac);
  }, [b, u]);
  if (!b) return null;
  const g = BILDIRIM_GORUNUMU[b.tur];
  return (
    <Pressable
      onPress={() => u.bildirimiKapat()}
      accessibilityLiveRegion="polite"
      style={[s.serit, { backgroundColor: g.zemin }]}
    >
      <Ikon ad={g.ikon} renk={g.renk} boy={22} />
      <View style={s.esnek}>
        <Yazi bicim="vurgu" renk={g.renk}>{b.baslik}</Yazi>
        <Yazi bicim="kucuk" renk={g.renk}>{b.metin}</Yazi>
      </View>
    </Pressable>
  );
}

/** Geri alınan işlemler gözden kaçmasın diye kapatılana kadar ekranda kalır. */
export function GeriAlinanUyarisi() {
  const u = useUygulama();
  const liste = u.geriAlinanlar;
  return (
    <Modal visible={liste.length > 0} transparent animationType="fade" onRequestClose={() => u.geriAlinanlariKapat()}>
      <View style={s.perde}>
        <View style={s.kutu}>
          <View style={s.kutuBaslik}>
            <Ikon ad="undo-variant" renk={renk.red} boy={26} />
            <Yazi bicim="baslik" style={s.esnek}>
              {liste.length === 1 ? 'Bir işlem geri alındı' : `${liste.length} işlem geri alındı`}
            </Yazi>
          </View>
          <Yazi bicim="kucuk">Başka bir tabletin işlemi sırada önce geldi. Aşağıdaki kayıtlar artık geçerli değil.</Yazi>
          <ScrollView style={s.liste}>
            {liste.map(({ islem, kod }) => (
              <View key={islem.islem_id} style={s.geriAlinan}>
                <View style={s.geriAlinanUst}>
                  <Yazi bicim="kod" renk={renk.murekkep}>{islem.islem_id}</Yazi>
                  <Yazi bicim="kod" renk={renk.red}>{kod}</Yazi>
                </View>
                <Yazi bicim="vurgu">{islemMetni(u.alan!, islem)}</Yazi>
                <Yazi bicim="kucuk">{KOD_ACIKLAMASI[kod]}</Yazi>
              </View>
            ))}
          </ScrollView>
          <Dugme metin="Anladım" basinca={() => u.geriAlinanlariKapat()} />
        </View>
      </View>
    </Modal>
  );
}

/**
 * Son işlemin sonucu. Kaydedilen işlem önce YEREL görünür, senkronizasyondan sonra aynı kart
 * KABUL ya da RED durumuna döner.
 */
export function SonucKarti({ yanit }: { yanit: IslemYaniti }) {
  const u = useUygulama();
  if (!yanit.tamam) {
    return (
      <View style={[s.kart, { backgroundColor: renk.redZemin }]} accessibilityLiveRegion="assertive">
        <Ikon ad="close-circle" renk={renk.red} boy={26} />
        <View style={s.esnek}>
          <Yazi bicim="kod" renk={renk.red}>{yanit.kod}</Yazi>
          <Yazi bicim="vurgu" renk={renk.red}>{KOD_ACIKLAMASI[yanit.kod]}</Yazi>
        </View>
      </View>
    );
  }
  const { islem } = yanit;
  const bilgi = u.islemDurumu(islem.islem_id);
  const g = DURUM_GORUNUMU[bilgi?.durum ?? 'YEREL'];
  return (
    <View style={[s.kart, { backgroundColor: g.zemin }]} accessibilityLiveRegion="polite">
      <Ikon ad={g.ikon} renk={g.renk} boy={26} />
      <View style={s.esnek}>
        <Yazi bicim="vurgu" renk={g.renk}>{islemMetni(u.alan!, islem)}</Yazi>
        <Yazi bicim="kucuk" renk={g.renk}>{bilgi?.kod ? KOD_ACIKLAMASI[bilgi.kod] : g.aciklama}</Yazi>
        <Yazi bicim="kod" renk={g.renk}>
          {islem.islem_id} · saat {islem.saat} · {bilgi?.kod ?? g.metin}
        </Yazi>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  esnek: { flex: 1 },
  serit: {
    position: 'absolute', top: 6, left: 10, right: 10, zIndex: 10,
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: olcu.kose,
    elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 3 },
  },
  perde: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: 'rgba(12,18,28,0.6)' },
  kutu: { width: '100%', maxWidth: 460, maxHeight: '85%', gap: 12, padding: 18, borderRadius: 16, backgroundColor: renk.yuzey },
  kutuBaslik: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  liste: { flexGrow: 0 },
  geriAlinan: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: renk.cizgi, gap: 2 },
  geriAlinanUst: { flexDirection: 'row', justifyContent: 'space-between' },
  kart: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: olcu.kose },
});
