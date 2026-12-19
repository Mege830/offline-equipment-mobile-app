// Her ekranda kullanılan küçük parçalar: yazı, ikon, düğme, seçim çubuğu, durum etiketi.

import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import type { IslemDurumu } from '../../../modul/src/index.ts';
import { DURUM_GORUNUMU, olcu, renk, yazi } from '../tema';

export type IkonAdi = ComponentProps<typeof MaterialCommunityIcons>['name'];

export function Ikon({ ad, boy = 20, renk: r = renk.murekkep }: { ad: IkonAdi; boy?: number; renk?: string }) {
  return <MaterialCommunityIcons name={ad} size={boy} color={r} />;
}

const YAZI_BICIMI = StyleSheet.create({
  baslik: { fontFamily: yazi.kalin, fontSize: 19, lineHeight: 25, color: renk.murekkep },
  govde: { fontFamily: yazi.normal, fontSize: 15, lineHeight: 21, color: renk.murekkep },
  vurgu: { fontFamily: yazi.kalin, fontSize: 15, lineHeight: 21, color: renk.murekkep },
  kucuk: { fontFamily: yazi.normal, fontSize: 13, lineHeight: 18, color: renk.soluk },
  kod: { fontFamily: yazi.kod, fontSize: 13, lineHeight: 18, color: renk.soluk },
});

export function Yazi({ bicim = 'govde', renk: r, style, satir, children }: {
  bicim?: keyof typeof YAZI_BICIMI;
  renk?: string;
  style?: StyleProp<TextStyle>;
  /** En fazla satır sayısı; sığmayan metin üç noktayla biter. */
  satir?: number;
  children: ReactNode;
}) {
  return (
    <Text
      style={[YAZI_BICIMI[bicim], r ? { color: r } : null, style]}
      numberOfLines={satir}
      maxFontSizeMultiplier={1.3}
    >
      {children}
    </Text>
  );
}

export function Dugme({ metin, ikon, basinca, tur = 'birincil', pasif = false, style }: {
  metin: string;
  ikon?: IkonAdi;
  basinca: () => void;
  tur?: 'birincil' | 'ikincil' | 'tehlike';
  pasif?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const on = tur === 'birincil' ? '#FFFFFF' : tur === 'tehlike' ? renk.red : renk.birincil;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={pasif}
      onPress={basinca}
      style={({ pressed }) => [
        s.dugme,
        tur === 'birincil'
          ? { backgroundColor: pressed ? renk.birincilBasili : renk.birincil }
          : { backgroundColor: pressed ? renk.zemin : renk.yuzey, borderWidth: 1, borderColor: renk.cizgi },
        pasif && { opacity: 0.45 },
        style,
      ]}
    >
      {ikon && <Ikon ad={ikon} renk={on} />}
      <Yazi bicim="vurgu" renk={on} satir={1}>{metin}</Yazi>
    </Pressable>
  );
}

/** Yan yana seçenekler; biri seçilidir. */
export function SecimCubugu<T>({ secenekler, secili, secince }: {
  secenekler: { deger: T; metin: string }[];
  secili: T;
  secince: (deger: T) => void;
}) {
  return (
    <View style={s.cubuk} accessibilityRole="radiogroup">
      {secenekler.map(({ deger, metin }) => {
        const bu = deger === secili;
        return (
          <Pressable
            key={metin}
            accessibilityRole="radio"
            accessibilityState={{ checked: bu }}
            onPress={() => secince(deger)}
            style={[s.cubukParca, bu && s.cubukSecili]}
          >
            <Yazi bicim={bu ? 'vurgu' : 'govde'} renk={bu ? renk.murekkep : renk.soluk} satir={1} style={s.cubukYazi}>
              {metin}
            </Yazi>
          </Pressable>
        );
      })}
    </View>
  );
}

/** YEREL / KABUL / RED etiketi. Renk tek başına kullanılmaz, yanında ikon ve yazı vardır. */
export function DurumEtiketi({ durum }: { durum: IslemDurumu['durum'] }) {
  const g = DURUM_GORUNUMU[durum];
  return (
    <View style={[s.etiket, { backgroundColor: g.zemin }]}>
      <Ikon ad={g.ikon} boy={14} renk={g.renk} />
      <Yazi bicim="kod" renk={g.renk}>{g.metin}</Yazi>
    </View>
  );
}

const s = StyleSheet.create({
  dugme: {
    minHeight: olcu.dokunma + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: olcu.kose,
  },
  cubuk: { flexDirection: 'row', padding: 3, borderRadius: olcu.kose, backgroundColor: '#E3E7ED' },
  cubukParca: {
    flex: 1,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderRadius: olcu.kose - 3,
  },
  cubukSecili: { backgroundColor: renk.yuzey, elevation: 1, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } },
  cubukYazi: { textAlign: 'center' },
  etiket: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
});
