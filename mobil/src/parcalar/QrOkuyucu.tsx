import { CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { olcu, renk, yazi } from '../tema';
import { Dugme, Ikon, Yazi } from './Temel';

export function QrOkuyucu({ okununca, kapat }: { okununca: (qr: string) => void; kapat: () => void }) {
  const kenar = useSafeAreaInsets();
  const [izin, izinIste] = useCameraPermissions();
  const [elle, setElle] = useState(false);
  const [metin, setMetin] = useState('EKP-');
  const bitti = useRef(false);

  useEffect(() => {
    if (izin && !izin.granted && izin.canAskAgain) void izinIste();
  }, [izin, izinIste]);

  const oku = (qr: string) => {
    if (bitti.current) return;
    bitti.current = true;
    Keyboard.dismiss();
    okununca(qr);
  };

  const kameraYok = izin !== null && !izin.granted;
  const elleAcik = elle || kameraYok;
  return (
    <Modal visible animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={kapat}>
      <View style={s.kap}>
        {izin?.granted && (
          <CameraView
            style={StyleSheet.absoluteFill}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={elle ? undefined : ({ data }) => oku(data)}
          />
        )}

        {!elleAcik && (
          <View style={s.orta} pointerEvents="none">
            <View style={s.hedef}>
              <View style={[s.kose, { top: 0, left: 0, borderTopWidth: 5, borderLeftWidth: 5 }]} />
              <View style={[s.kose, { top: 0, right: 0, borderTopWidth: 5, borderRightWidth: 5 }]} />
              <View style={[s.kose, { bottom: 0, left: 0, borderBottomWidth: 5, borderLeftWidth: 5 }]} />
              <View style={[s.kose, { bottom: 0, right: 0, borderBottomWidth: 5, borderRightWidth: 5 }]} />
            </View>
          </View>
        )}

        <View style={[s.ust, { paddingTop: kenar.top + 8, paddingLeft: kenar.left + 16, paddingRight: kenar.right + 8 }]}>
          <View style={s.baslik}>
            <Yazi bicim="baslik" renk="#FFFFFF" style={s.esnek}>
              {elleAcik ? 'QR metnini yazın' : 'Ekipmanın QR kodunu gösterin'}
            </Yazi>
            <Pressable accessibilityRole="button" accessibilityLabel="Kapat" onPress={kapat} style={s.kapat}>
              <Ikon ad="close" boy={26} renk="#FFFFFF" />
            </Pressable>
          </View>
          {elleAcik && (
            <View style={s.elle}>
              <TextInput
                value={metin}
                onChangeText={setMetin}
                onSubmitEditing={() => oku(metin.trim())}
                placeholder="EKP-E1-18"
                placeholderTextColor={renk.soluk}
                autoCapitalize="characters"
                autoCorrect={false}
                autoFocus={elle}
                returnKeyType="done"
                accessibilityLabel="QR metni"
                style={s.girdi}
              />
              <Dugme metin="Oku" basinca={() => oku(metin.trim())} />
            </View>
          )}
          {kameraYok && (
            <View style={s.izin}>
              <Yazi renk="#FFFFFF">QR okumak için kamera izni gerekiyor.</Yazi>
              {izin.canAskAgain && <Dugme metin="İzin ver" tur="ikincil" basinca={() => void izinIste()} />}
            </View>
          )}
        </View>

        {!kameraYok && (
          <View style={[s.alt, { paddingBottom: kenar.bottom + 20 }]} pointerEvents="box-none">
            <Pressable
              accessibilityRole="button"
              style={s.gecis}
              onPress={() => {
                Keyboard.dismiss();
                setElle(!elle);
              }}
            >
              <Ikon ad={elle ? 'qrcode-scan' : 'keyboard-outline'} renk="#FFFFFF" />
              <Yazi bicim="vurgu" renk="#FFFFFF">{elle ? 'Kamerayla oku' : 'Elle gir'}</Yazi>
            </Pressable>
          </View>
        )}
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  esnek: { flex: 1 },
  kap: { flex: 1, backgroundColor: renk.murekkep },
  orta: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  hedef: { width: '72%', maxWidth: 340, aspectRatio: 1 },
  kose: { position: 'absolute', width: 44, height: 44, borderColor: '#FFFFFF', borderRadius: 6 },
  ust: { position: 'absolute', top: 0, left: 0, right: 0, gap: 12, paddingBottom: 14, backgroundColor: 'rgba(18,26,38,0.82)' },
  baslik: { flexDirection: 'row', alignItems: 'center' },
  kapat: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  elle: { flexDirection: 'row', gap: 8, paddingRight: 8 },
  izin: { gap: 12, paddingRight: 8 },
  alt: { position: 'absolute', bottom: 0, left: 0, right: 0, alignItems: 'center' },
  gecis: {
    minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20,
    borderRadius: olcu.kose, backgroundColor: 'rgba(18,26,38,0.82)',
  },
  girdi: {
    flex: 1, minHeight: 52, paddingHorizontal: 14, borderRadius: olcu.kose, backgroundColor: renk.yuzey,
    fontFamily: yazi.kod, fontSize: 17, color: renk.murekkep,
  },
});
