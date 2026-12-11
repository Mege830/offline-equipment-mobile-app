// Kamera görüntüsü ve QR okuma. Emülatör için QR metni elle de yazılabilir.

import { CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { olcu, renk, yazi } from '../tema';
import { Dugme, Ikon, Yazi } from './Temel';

/** Aynı kod bu kadar süre görüntüden çıkmadan yeniden okunmuş sayılmaz. */
const TEKRAR_MS = 1500;

export function QrOkuyucu({ okununca }: { okununca: (qr: string) => void }) {
  const [izin, izinIste] = useCameraPermissions();
  const [elle, setElle] = useState(false);
  const [metin, setMetin] = useState('EKP-');
  const son = useRef({ qr: '', an: 0 });

  useEffect(() => {
    if (izin && !izin.granted && izin.canAskAgain) void izinIste();
  }, [izin, izinIste]);

  const kameradan = (qr: string) => {
    const an = Date.now();
    const ayni = qr === son.current.qr && an - son.current.an < TEKRAR_MS;
    son.current = { qr, an };
    if (!ayni) okununca(qr);
  };
  const elleGonder = () => {
    Keyboard.dismiss();
    setElle(false);
    setMetin('EKP-');
    okununca(metin.trim());
  };

  const kameraYok = izin !== null && !izin.granted;
  return (
    <View style={s.kap}>
      {izin?.granted && (
        <CameraView
          style={StyleSheet.absoluteFill}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => kameradan(data)}
        />
      )}
      {kameraYok ? (
        <View style={s.izin}>
          <Yazi renk="#FFFFFF" style={s.orta}>QR okumak için kamera izni gerekiyor.</Yazi>
          {izin.canAskAgain && <Dugme metin="İzin ver" tur="ikincil" basinca={() => void izinIste()} />}
        </View>
      ) : (
        <View style={s.hedef} pointerEvents="none">
          <View style={[s.kose, { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4 }]} />
          <View style={[s.kose, { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4 }]} />
          <View style={[s.kose, { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4 }]} />
          <View style={[s.kose, { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4 }]} />
        </View>
      )}

      {elle || kameraYok ? (
        <View style={s.elle}>
          <TextInput
            value={metin}
            onChangeText={setMetin}
            onSubmitEditing={elleGonder}
            placeholder="EKP-E1-18"
            placeholderTextColor={renk.soluk}
            autoCapitalize="characters"
            autoCorrect={false}
            autoFocus={elle}
            returnKeyType="done"
            accessibilityLabel="QR metni"
            style={s.girdi}
          />
          <Dugme metin="Oku" basinca={elleGonder} />
        </View>
      ) : (
        <Pressable accessibilityRole="button" style={s.elleAc} onPress={() => setElle(true)}>
          <Ikon ad="keyboard-outline" renk="#FFFFFF" />
          <Yazi bicim="kucuk" renk="#FFFFFF">Elle gir</Yazi>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.murekkepAcik, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  orta: { textAlign: 'center' },
  izin: { gap: 12, padding: 24, paddingBottom: 76, alignItems: 'center' },
  hedef: { height: '68%', maxHeight: 280, aspectRatio: 1 },
  kose: { position: 'absolute', width: 30, height: 30, borderColor: '#FFFFFF', borderRadius: 4 },
  elleAc: {
    position: 'absolute', right: 10, bottom: 10, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, borderRadius: 10, backgroundColor: 'rgba(18,26,38,0.75)',
  },
  elle: { position: 'absolute', left: 10, right: 10, bottom: 10, flexDirection: 'row', gap: 8 },
  girdi: {
    flex: 1, minHeight: 52, paddingHorizontal: 14, borderRadius: olcu.kose, backgroundColor: renk.yuzey,
    fontFamily: yazi.kod, fontSize: 17, color: renk.murekkep,
  },
});
