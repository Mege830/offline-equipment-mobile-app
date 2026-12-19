// Modülün birim testleri.  Çalıştırma: npm --prefix modul test

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AlanModeli, Cihaz, kontrolHanesi, qrCoz, qrUret, Sunucu } from '../src/index.ts';
import type { Islem, IslemIstegi } from '../src/index.ts';

const alan = new AlanModeli({
  ayarlar: { pil_esigi: 20, mobil_paket: 2, ilk_bekleme_sn: 5, en_fazla_bekleme_sn: 40 },
  roller: { OGRENCI: { en_fazla_ekipman: 2 } },
  kullanicilar: [{ id: 'u1', ad: 'A', rol: 'OGRENCI' }, { id: 'u2', ad: 'B', rol: 'OGRENCI' }],
  ekipmanlar: ['E1', 'E2', 'E3'].map((id) => ({ id, ad: id })),
  malzemeler: [{ id: 'M1', ad: 'M1', stok: 2 }],
  cihazlar: [1, 2, 3].map((no) => ({ id: `T${no}`, no, ad: `T${no}` })),
});

const odunc = (ekipman: string, kullanici: string): IslemIstegi =>
  ({ tur: 'ODUNC', qr: qrUret(ekipman), kullanici });

function kaydet(cihaz: Cihaz, istek: IslemIstegi): Islem {
  const hazir = cihaz.islemHazirla(istek);
  assert.ok(hazir.tamam, JSON.stringify(hazir));
  cihaz.islemYaz(hazir.deger);
  return hazir.deger;
}

function senkron(cihaz: Cihaz, sunucu: Sunucu, yanitKaybi = false, simdi = 0) {
  const giden = cihaz.senkronBaslat(simdi);
  assert.ok(giden.tamam, JSON.stringify(giden));
  const yanit = sunucu.senkron(giden.deger);
  if (yanitKaybi) {
    cihaz.agHatasi(simdi);
    return null;
  }
  const geriAlinan = cihaz.geriAlinanlar(yanit);
  const { veri, sonuc } = cihaz.senkronHesapla(yanit);
  cihaz.senkronYaz(veri);
  return { ...sonuc, geriAlinan };
}

test('K9: QR metni üretilir ve çözülür', () => {
  assert.equal(kontrolHanesi('E1'), '18');
  assert.equal(qrUret('E1'), 'EKP-E1-18');
  assert.equal(qrCoz('EKP-E1-18'), 'E1');
  for (const hatali of ['EKP-E1-81', 'ekp-E1-18', 'EKP-E1-18 ', 'EKP-E1-18\n', 'EKP--00', 'EKP-E-1-18', 'E1', '', null]) {
    assert.equal(qrCoz(hatali), null, String(hatali));
  }
});

test('K2: reddedilen işlem saati ve sayacı artırmaz', () => {
  const t1 = new Cihaz('T1', alan);
  kaydet(t1, odunc('E1', 'u1'));
  assert.deepEqual(t1.islemHazirla(odunc('E1', 'u2')), { tamam: false, kod: 'ZATEN_ODUNCTE' });
  const ikinci = kaydet(t1, odunc('E2', 'u2'));
  assert.equal(ikinci.islem_id, 'T1-2');
  assert.equal(ikinci.saat, 2);
});

test('K2: senkrondan sonra saat kayıttaki en büyük saate çıkar', () => {
  const sunucu = new Sunucu(alan);
  const [t1, t2] = [new Cihaz('T1', alan), new Cihaz('T2', alan)];
  for (let i = 0; i < 5; i++) kaydet(t1, { tur: 'STOK_EKLE', malzeme: 'M1', adet: 1 });
  senkron(t1, sunucu);
  senkron(t2, sunucu);
  assert.equal(t2.saat, 5);
  assert.equal(kaydet(t2, odunc('E1', 'u1')).saat, 6);
});

test('K5: küçük saatli işlem sonradan gelip eskisini geri alır', () => {
  const sunucu = new Sunucu(alan);
  const [t1, t3] = [new Cihaz('T1', alan), new Cihaz('T3', alan)];
  kaydet(t1, odunc('E1', 'u1'));
  kaydet(t1, odunc('E2', 'u1'));
  kaydet(t3, odunc('E2', 'u2'));
  senkron(t1, sunucu);
  const geriAlinmis = [{ islem_id: 'T1-2', durum: 'RED', kod: 'ZATEN_ODUNCTE' }];
  assert.deepEqual(senkron(t3, sunucu)!.degisenler, geriAlinmis);

  // T1 geri alınmayı sonraki senkronunda öğrenir. O senkronda sunucuda bir şey değişmez,
  // bu yüzden uyarı degisenler'den değil iki oynatmanın farkından bulunur.
  const sonuc = senkron(t1, sunucu)!;
  assert.deepEqual(sonuc.degisenler, []);
  assert.deepEqual(sonuc.geriAlinan, geriAlinmis);
  assert.deepEqual(senkron(t1, sunucu)!.geriAlinan, []); // ikinci kez uyarılmaz
});

test('K7: yanıt kaybından sonra tekrar gönderilen işlem bir kez uygulanır', () => {
  const sunucu = new Sunucu(alan);
  const t2 = new Cihaz('T2', alan);
  t2.ag = 'MOBIL';
  kaydet(t2, { tur: 'TUKET', malzeme: 'M1', adet: 1 });
  kaydet(t2, odunc('E1', 'u1'));
  kaydet(t2, odunc('E2', 'u1'));
  senkron(t2, sunucu, true);
  assert.equal(t2.bekleyen.length, 3);
  const sonuc = senkron(t2, sunucu, false, 5)!;
  assert.deepEqual([sonuc.gonderilen, sonuc.tekrar, sonuc.kalan], [0, 2, 1]);
  assert.equal(sunucu.sorgu().durum.stok.get('M1'), 1);
});

test('K6: hem bilinen kayıtta hem bekleyende olan işlem yerel görünümde bir kez sayılır', () => {
  const sunucu = new Sunucu(alan);
  const t2 = new Cihaz('T2', alan);
  for (let i = 0; i < 3; i++) kaydet(t2, { tur: 'STOK_EKLE', malzeme: 'M1', adet: 1 });
  senkron(t2, sunucu, true); // üçü de sunucuya ulaştı, yanıt kayboldu
  t2.ag = 'MOBIL';
  senkron(t2, sunucu, false, 5); // yalnız ilk ikisi gönderildi, T2-3 iki listede birden
  assert.deepEqual(t2.bekleyen.map((i) => i.islem_id), ['T2-3']);
  assert.equal(t2.gorunum().stok.get('M1'), 5);
});

test('K8: bekleme süresi ikiye katlanır, üst sınırda kalır, başarıyla sıfırlanır', () => {
  const t1 = new Cihaz('T1', alan);
  t1.ag = 'YOK';
  let simdi = 0;
  const beklemeler = [1, 2, 3, 4, 5].map(() => {
    assert.deepEqual(t1.senkronBaslat(simdi), { tamam: false, kod: 'BAGLANTI_YOK' });
    const bekleme = t1.sonrakiDeneme - simdi;
    assert.deepEqual(t1.senkronBaslat(simdi), { tamam: false, kod: 'ERKEN_DENEME' });
    simdi = t1.sonrakiDeneme;
    return bekleme;
  });
  assert.deepEqual(beklemeler, [5, 10, 20, 40, 40]);
  t1.ag = 'WIFI';
  senkron(t1, new Sunucu(alan), false, simdi);
  assert.deepEqual([t1.hataSayisi, t1.sonrakiDeneme], [0, 0]);
});

test('K8: düşük pil ertelemedir, ağ hatası sayılmaz', () => {
  const t1 = new Cihaz('T1', alan);
  t1.pil = 19;
  assert.deepEqual(t1.senkronBaslat(0), { tamam: false, kod: 'PIL_DUSUK' });
  assert.equal(t1.hataSayisi, 0);
  t1.pil = 20;
  assert.ok(t1.senkronBaslat(0).tamam);
});

test('K10: kapanma belleği sıfırlar, veri tabanındakini korur', () => {
  const t3 = new Cihaz('T3', alan);
  kaydet(t3, odunc('E1', 'u1'));
  t3.agHatasi(0);
  t3.agHatasi(6);
  assert.equal(t3.sonrakiDeneme, 16);
  t3.kapat();
  assert.deepEqual(t3.islemHazirla(odunc('E2', 'u1')), { tamam: false, kod: 'CIHAZ_KAPALI' });
  t3.ac();
  assert.deepEqual([t3.hataSayisi, t3.sonrakiDeneme], [0, 0]);
  assert.deepEqual([t3.saat, t3.sayac, t3.bekleyen.length], [1, 1, 1]);
});

test('K10: hazırlanan ama yazılmayan işlem iz bırakmaz', () => {
  const t1 = new Cihaz('T1', alan);
  assert.ok(t1.islemHazirla(odunc('E1', 'u1')).tamam);
  assert.deepEqual([t1.saat, t1.sayac, t1.bekleyen.length], [0, 0, 0]);
  assert.equal(kaydet(t1, odunc('E1', 'u1')).islem_id, 'T1-1');
});

test('cihazOzeti: verisi silinen tablet eski numaraları yeniden kullanmaz', () => {
  const sunucu = new Sunucu(alan);
  const t1 = new Cihaz('T1', alan);
  kaydet(t1, odunc('E1', 'u1'));
  kaydet(t1, odunc('E2', 'u1'));
  senkron(t1, sunucu);
  const yeni = new Cihaz('T1', alan, { ...sunucu.cihazOzeti('T1'), bekleyen: [], bilinen: [] });
  assert.equal(kaydet(yeni, odunc('E3', 'u2')).islem_id, 'T1-3');
  assert.equal(senkron(yeni, sunucu)!.gonderilen, 1);
});

test('tüketimde kullanıcı seçilirse kayda geçer, seçilmezse alan hiç eklenmez', () => {
  const sunucu = new Sunucu(alan);
  const t1 = new Cihaz('T1', alan);
  const kisili = kaydet(t1, { tur: 'TUKET', malzeme: 'M1', adet: 1, kullanici: 'u2' });
  const kisisiz = kaydet(t1, { tur: 'STOK_EKLE', malzeme: 'M1', adet: 1 });
  assert.equal('kullanici' in kisili && kisili.kullanici, 'u2');
  assert.equal('kullanici' in kisisiz, false);
  assert.deepEqual(senkron(t1, sunucu)!.gonderilen, 2);
  assert.deepEqual(t1.bilinen, [kisili, kisisiz]);
});
