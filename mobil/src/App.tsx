// Uygulamanın iskeleti: üstte durum satırı, ortada seçili ekran, altta sekmeler.

import { IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono/500Medium';
import { IBMPlexSans_400Regular } from '@expo-google-fonts/ibm-plex-sans/400Regular';
import { IBMPlexSans_500Medium } from '@expo-google-fonts/ibm-plex-sans/500Medium';
import { IBMPlexSans_600SemiBold } from '@expo-google-fonts/ibm-plex-sans/600SemiBold';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { DenemeEkrani } from './ekranlar/DenemeEkrani';
import { EkipmanEkrani } from './ekranlar/EkipmanEkrani';
import { KayitlarEkrani } from './ekranlar/KayitlarEkrani';
import { KurulumEkrani } from './ekranlar/KurulumEkrani';
import { MalzemeEkrani } from './ekranlar/MalzemeEkrani';
import { DurumSatiri } from './parcalar/DurumSatiri';
import { Ikon, Yazi } from './parcalar/Temel';
import type { IkonAdi } from './parcalar/Temel';
import { BildirimSeridi, GeriAlinanUyarisi } from './parcalar/Uyarilar';
import { renk } from './tema';
import { useUygulama } from './uygulama';

const SEKMELER = [
  { ad: 'Ekipman', ikon: 'qrcode-scan', Ekran: EkipmanEkrani },
  { ad: 'Malzeme', ikon: 'package-variant-closed', Ekran: MalzemeEkrani },
  { ad: 'Kayıtlar', ikon: 'clipboard-list-outline', Ekran: KayitlarEkrani },
  { ad: 'Deneme', ikon: 'flask-outline', Ekran: DenemeEkrani },
] satisfies { ad: string; ikon: IkonAdi; Ekran: () => React.JSX.Element }[];

export default function App() {
  const [hazir, hata] = useFonts({
    IBMPlexSans_400Regular, IBMPlexSans_500Medium, IBMPlexSans_600SemiBold, IBMPlexMono_500Medium,
    ...MaterialCommunityIcons.font,
  });
  if (!hazir && !hata) return null;
  return (
    <SafeAreaProvider>
      <Iskelet />
    </SafeAreaProvider>
  );
}

function Iskelet() {
  const u = useUygulama();
  const kenar = useSafeAreaInsets();
  const [secili, setSecili] = useState(0);

  // Android geri tuşu: önce ilk sekmeye döner, oradayken uygulamadan çıkar.
  useEffect(() => {
    const dinleyici = BackHandler.addEventListener('hardwareBackPress', () => {
      if (secili === 0) return false;
      setSecili(0);
      return true;
    });
    return () => dinleyici.remove();
  }, [secili]);

  if (!u.cihaz) {
    return (
      <View style={[s.kok, { paddingTop: kenar.top, paddingBottom: kenar.bottom }]}>
        <StatusBar style="dark" />
        <KurulumEkrani />
      </View>
    );
  }

  const { Ekran } = SEKMELER[secili]!;
  return (
    <KeyboardAvoidingView style={s.kok} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="light" />
      <View style={[s.ust, { paddingTop: kenar.top, paddingLeft: kenar.left, paddingRight: kenar.right }]}>
        <DurumSatiri />
      </View>
      <View style={[s.esnek, { paddingLeft: kenar.left, paddingRight: kenar.right }]}>
        <Ekran />
        <BildirimSeridi />
      </View>
      <View style={[s.sekmeler, { paddingBottom: kenar.bottom }]} accessibilityRole="tablist">
        {SEKMELER.map(({ ad, ikon }, sira) => {
          const bu = sira === secili;
          const r = bu ? renk.birincil : renk.soluk;
          return (
            <Pressable
              key={ad}
              accessibilityRole="tab"
              accessibilityState={{ selected: bu }}
              onPress={() => setSecili(sira)}
              style={s.sekme}
            >
              <Ikon ad={ikon} boy={23} renk={r} />
              <Yazi bicim="kucuk" renk={r} satir={1}>{ad}</Yazi>
            </Pressable>
          );
        })}
      </View>
      <GeriAlinanUyarisi />
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  esnek: { flex: 1 },
  kok: { flex: 1, backgroundColor: renk.zemin },
  ust: { backgroundColor: renk.murekkep },
  sekmeler: { flexDirection: 'row', backgroundColor: renk.yuzey, borderTopWidth: 1, borderTopColor: renk.cizgi },
  sekme: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 1 },
});
