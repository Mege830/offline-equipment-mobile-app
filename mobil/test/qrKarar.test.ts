import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QrKarar } from '../src/qrKarar.ts';

const yeni = () => new QrKarar((qr) => qr.startsWith('EKP-E'));
function oynat(karar: QrKarar, adim: number, son: number, kod: (an: number) => string, cercevede = true) {
  for (let an = 0; an <= son; an += adim) {
    const d = karar.gor(kod(an), cercevede, an);
    if (d.asama === 'kesin') return { an, ...d };
  }
  return null;
}

test('QR: tanınan kod bir saniye sabit kalınca kesinleşir', () => {
  assert.equal(oynat(yeni(), 50, 5000, () => 'EKP-E1-18')?.an, 1000);
  assert.equal(oynat(yeni(), 500, 5000, () => 'EKP-E1-18')?.an, 1000);
});

test('QR: tanınmayan kod için iki saniye beklenir', () => {
  assert.equal(oynat(yeni(), 50, 5000, () => 'LAB-123')?.an, 2000);
});

test('QR: kadrajdan geçerken görünen hatalı kod sonucu belirlemez', () => {
  const sonuc = oynat(yeni(), 50, 6000, (an) => (an < 400 ? 'LAB-123' : 'EKP-E1-18'));
  assert.equal(sonuc?.qr, 'EKP-E1-18');
});

test('QR: iki kod birden görünürken karar verilmez', () => {
  assert.equal(oynat(yeni(), 50, 10000, (an) => ((an / 50) % 3 ? 'EKP-E1-18' : 'EKP-E2-19')), null);
});

test('QR: çerçevenin dışındaki kod okunmaz', () => {
  assert.equal(oynat(yeni(), 50, 5000, () => 'EKP-E1-18', false), null);
});

test('QR: kod kaybolursa süre baştan başlar', () => {
  const karar = yeni();
  for (let an = 0; an <= 800; an += 50) karar.gor('EKP-E1-18', true, an);
  assert.equal(karar.koptuMu(1900), true);
  assert.equal(karar.gor('EKP-E1-18', true, 1900).asama, 'bekleniyor');
});
