// İlk açılış: başlangıç verisi sunucudan alınır ve bu tabletin hangi cihaz olduğu seçilir.

import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Dugme, Ikon, Yazi } from '../parcalar/Temel';
import type { BaslangicYaniti } from '../istemci';
import { olcu, renk, yazi } from '../tema';
import { useUygulama } from '../uygulama';

export function KurulumEkrani() {
  const u = useUygulama();
  const [adres, setAdres] = useState(u.sunucu);
  const [yanit, setYanit] = useState<BaslangicYaniti | null>(null);
  const [durum, setDurum] = useState<'bagliyor' | 'hata' | 'tamam'>('bagliyor');

  const baglan = async () => {
    setDurum('bagliyor');
    try {
      setYanit(await u.baglan(adres.trim().replace(/\/+$/, '')));
      setDurum('tamam');
    } catch {
      setYanit(null);
      setDurum('hata');
    }
  };
  // Adres çoğu zaman doğru tahmin edilir; kullanıcı düğmeye basmadan denenir.
  useEffect(() => { void baglan(); }, []);

  return (
    <KeyboardAvoidingView style={s.esnek} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.ekran} keyboardShouldPersistTaps="handled">
        <Yazi style={s.baslik}>Ekipman Masası</Yazi>
        {yanit ? (
          <>
            <Yazi>Bu tablet hangi laboratuvarda?</Yazi>
            {yanit.baslangic.cihazlar.map((c) => (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                onPress={() => u.cihazSec(c.id, yanit)}
                style={({ pressed }) => [s.cihaz, pressed && { backgroundColor: renk.birincilZemin, borderColor: renk.birincil }]}
              >
                <View style={s.cihazNo}><Yazi bicim="kod" renk="#FFFFFF">{c.id}</Yazi></View>
                <Yazi bicim="vurgu" style={s.esnek}>{c.ad}</Yazi>
                <Ikon ad="chevron-right" boy={24} renk={renk.soluk} />
              </Pressable>
            ))}
          </>
        ) : (
          <>
            <Yazi>Başlangıç verisi sunucudan alınacak. Sunucu penceresinde yazan adresi girin.</Yazi>
            <TextInput
              value={adres}
              onChangeText={setAdres}
              onSubmitEditing={() => void baglan()}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              accessibilityLabel="Sunucu adresi"
              style={s.girdi}
            />
            {durum === 'bagliyor'
              ? <ActivityIndicator size="large" color={renk.birincil} style={s.bekle} />
              : <Dugme metin="Bağlan" ikon="lan-connect" basinca={() => void baglan()} />}
            {durum === 'hata' && (
              <Yazi bicim="kucuk" renk={renk.red}>
                Sunucuya ulaşılamadı. Sunucu çalışıyor olmalı, tablet ve bilgisayar aynı ağda olmalı.
              </Yazi>
            )}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  esnek: { flex: 1 },
  ekran: { flexGrow: 1, justifyContent: 'center', gap: 14, padding: 24, width: '100%', maxWidth: 520, alignSelf: 'center' },
  baslik: { fontFamily: yazi.kalin, fontSize: 30, lineHeight: 38 },
  cihaz: {
    flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72, paddingHorizontal: 16,
    borderRadius: olcu.kose, borderWidth: 1, borderColor: renk.cizgi, backgroundColor: renk.yuzey,
  },
  cihazNo: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: renk.murekkep },
  girdi: {
    minHeight: 54, paddingHorizontal: 16, borderRadius: olcu.kose, borderWidth: 1, borderColor: renk.cizgi,
    backgroundColor: renk.yuzey, fontFamily: yazi.kod, fontSize: 17, color: renk.murekkep,
  },
  bekle: { padding: 10 },
});
