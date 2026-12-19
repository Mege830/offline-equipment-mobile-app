import { CameraView, useCameraPermissions } from 'expo-camera';
import type { BarcodeScanningResult } from 'expo-camera';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Keyboard, Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KARAR_SURESI, QrKarar } from '../qrKarar';
import type { OkumaDurumu } from '../qrKarar';
import { olcu, renk, yazi } from '../tema';
import { Dugme, Ikon, Yazi } from './Temel';

const SONUC_SURESI = { taninan: 600, taninmayan: 1100 } as const;

function anlatim(durum: OkumaDurumu, tani: (qr: string) => string | null): string {
  switch (durum.asama) {
    case 'araniyor': return 'QR kodunu çerçevenin içine getirin';
    case 'disarida': return 'Kod çerçevenin dışında, ortalayın';
    case 'karisik': return 'Birden çok kod görünüyor, yalnız birini gösterin';
    case 'bekleniyor': return 'Kod görüldü, sabit tutun';
    case 'kesin': return tani(durum.qr) ?? 'Bu kod tanınmadı';
  }
}

export function QrOkuyucu({ tani, okununca, kapat }: {
  tani: (qr: string) => string | null;
  okununca: (qr: string) => void;
  kapat: () => void;
}) {
  const kenar = useSafeAreaInsets();
  const [izin, izinIste] = useCameraPermissions();
  const [elle, setElle] = useState(false);
  const [metin, setMetin] = useState('EKP-');
  const [durum, setDurum] = useState<OkumaDurumu>({ asama: 'araniyor' });
  const [alan, setAlan] = useState({ en: 0, boy: 0 });
  const bitti = useRef(false);
  const karar = useRef<QrKarar | null>(null);
  karar.current ??= new QrKarar((qr) => tani(qr) !== null);
  const kapanis = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const dolum = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (izin && !izin.granted && izin.canAskAgain) void izinIste();
  }, [izin, izinIste]);

  useEffect(() => {
    const sayac = setInterval(() => {
      if (!bitti.current && karar.current!.koptuMu(Date.now())) {
        setDurum((d) => (d.asama === 'araniyor' ? d : { asama: 'araniyor' }));
      }
    }, 300);
    return () => {
      clearInterval(sayac);
      clearTimeout(kapanis.current);
    };
  }, []);

  const bekleyenQr = durum.asama === 'bekleniyor' ? durum.qr : null;
  const taniniyor = durum.asama === 'bekleniyor' && durum.taniniyor;
  useEffect(() => {
    if (bekleyenQr === null) return;
    dolum.setValue(0);
    const canlandirma = Animated.timing(dolum, {
      toValue: 1,
      duration: taniniyor ? KARAR_SURESI.taninan : KARAR_SURESI.taninmayan,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    canlandirma.start();
    return () => canlandirma.stop();
  }, [bekleyenQr, taniniyor, dolum]);

  const hedefBoyu = Math.min(alan.en * 0.72, HEDEF_EN_FAZLA);
  const cercevede = ({ origin, size }: BarcodeScanningResult['bounds']) => {
    if (!hedefBoyu || !size.width || !size.height) return true;
    const x = origin.x + size.width / 2 - alan.en / 2;
    const y = origin.y + size.height / 2 - alan.boy / 2;
    return Math.abs(x) <= hedefBoyu / 2 && Math.abs(y) <= hedefBoyu / 2;
  };

  const kameradaGorundu = ({ data, bounds }: BarcodeScanningResult) => {
    if (bitti.current) return;
    const yeni = karar.current!.gor(data, cercevede(bounds), Date.now());
    setDurum((d) =>
      d.asama === yeni.asama && ('qr' in d ? d.qr : null) === ('qr' in yeni ? yeni.qr : null) ? d : yeni);
    if (yeni.asama !== 'kesin') return;
    bitti.current = true;
    kapanis.current = setTimeout(
      () => okununca(yeni.qr),
      yeni.taniniyor ? SONUC_SURESI.taninan : SONUC_SURESI.taninmayan,
    );
  };

  const oku = (qr: string) => {
    if (bitti.current) return;
    bitti.current = true;
    Keyboard.dismiss();
    okununca(qr);
  };

  const kameraYok = izin !== null && !izin.granted;
  const elleAcik = elle || kameraYok;
  const koseRengi = durum.asama === 'kesin'
    ? (durum.taniniyor ? renk.kabulDolu : renk.redDolu)
    : durum.asama === 'bekleniyor' ? renk.yerelDolu : '#FFFFFF';
  return (
    <Modal visible animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={kapat}>
      <View
        style={s.kap}
        onLayout={({ nativeEvent: { layout } }) => setAlan({ en: layout.width, boy: layout.height })}
      >
        {izin?.granted && (
          <CameraView
            style={StyleSheet.absoluteFill}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={elle || durum.asama === 'kesin' ? undefined : kameradaGorundu}
          />
        )}

        {!elleAcik && (
          <View style={s.orta} pointerEvents="none">
            <View style={s.hedef}>
              <View style={[s.kose, { borderColor: koseRengi, top: 0, left: 0, borderTopWidth: 5, borderLeftWidth: 5 }]} />
              <View style={[s.kose, { borderColor: koseRengi, top: 0, right: 0, borderTopWidth: 5, borderRightWidth: 5 }]} />
              <View style={[s.kose, { borderColor: koseRengi, bottom: 0, left: 0, borderBottomWidth: 5, borderLeftWidth: 5 }]} />
              <View style={[s.kose, { borderColor: koseRengi, bottom: 0, right: 0, borderBottomWidth: 5, borderRightWidth: 5 }]} />
              <View style={s.durum} accessibilityLiveRegion="polite">
                <View style={s.durumUst}>
                  {durum.asama === 'kesin' && (
                    <Ikon ad={durum.taniniyor ? 'check-circle' : 'close-circle'} boy={22} renk={koseRengi} />
                  )}
                  <Yazi bicim="vurgu" renk="#FFFFFF" style={s.durumYazi}>{anlatim(durum, tani)}</Yazi>
                </View>
                {durum.asama === 'bekleniyor' && (
                  <View style={s.cubuk}>
                    <Animated.View style={[s.dolum, { transform: [{ scaleX: dolum }] }]} />
                  </View>
                )}
              </View>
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

const HEDEF_EN_FAZLA = 340;

const s = StyleSheet.create({
  esnek: { flex: 1 },
  kap: { flex: 1, backgroundColor: renk.murekkep },
  orta: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  hedef: { width: '72%', maxWidth: HEDEF_EN_FAZLA, aspectRatio: 1 },
  kose: { position: 'absolute', width: 44, height: 44, borderRadius: 6 },
  durum: {
    position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 16, gap: 10, padding: 12,
    borderRadius: olcu.kose, backgroundColor: 'rgba(18,26,38,0.82)',
  },
  durumUst: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  durumYazi: { flexShrink: 1, textAlign: 'center' },
  cubuk: { height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.25)' },
  dolum: { height: 6, borderRadius: 3, backgroundColor: renk.yerelDolu, transformOrigin: 'left' },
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
