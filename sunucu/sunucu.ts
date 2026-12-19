// Senkronizasyon sunucusu.  Kullanım: node sunucu/sunucu.ts [baslangic.json] [port]
//
//   GET  /baslangic  başlangıç verisi (ve cihazların kayıttaki son numaraları)
//   POST /senkron    { islemler: [...] } -> sunucu yanıtı
//
// İki uç nokta da yalnızca modülü çağırır. Kayıt bellekte tutulur.

import { readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { AlanModeli, Sunucu } from '../modul/src/index.ts';
import type { BaslangicDosyasi, Islem } from '../modul/src/index.ts';

const DOSYA = process.argv[2] ?? fileURLToPath(new URL('../baslangic.json', import.meta.url));
const PORT = Number(process.argv[3] ?? 4000);

function baslangicOku(): BaslangicDosyasi {
  return JSON.parse(readFileSync(DOSYA, 'utf8').replace(/^\uFEFF/, ''));
}

let dosyaZamani = statSync(DOSYA).mtimeMs;
let baslangic = baslangicOku();
const sunucu = new Sunucu(new AlanModeli(baslangic));

/** Başlangıç dosyası kaydedildiyse sunucuyu kapatmadan yeni değerlere geçer. */
function dosyaDegistiyseYukle(): void {
  const zaman = statSync(DOSYA).mtimeMs;
  if (zaman === dosyaZamani) return;
  dosyaZamani = zaman;
  try {
    baslangic = baslangicOku();
    sunucu.alanDegistir(new AlanModeli(baslangic));
    yaz('başlangıç dosyası yeniden okundu');
  } catch (hata) {
    yaz(`başlangıç dosyası okunamadı, eski değerler geçerli: ${hata}`);
  }
}

function yaz(metin: string): void {
  console.log(`${new Date().toLocaleTimeString('tr-TR')}  ${metin}`);
}

async function govde(istek: IncomingMessage): Promise<{ islemler: Islem[] }> {
  let metin = '';
  istek.setEncoding('utf8');
  for await (const parca of istek) metin += parca;
  return JSON.parse(metin);
}

function yanitla(yanit: ServerResponse, kod: number, veri: unknown): void {
  yanit.writeHead(kod, { 'Content-Type': 'application/json; charset=utf-8' });
  yanit.end(JSON.stringify(veri));
}

async function isle(istek: IncomingMessage, yanit: ServerResponse): Promise<void> {
  dosyaDegistiyseYukle();
  const yol = `${istek.method} ${istek.url?.split('?')[0]}`;

  if (yol === 'GET /baslangic') {
    const ozetler = Object.fromEntries(
      baslangic.cihazlar.map((c) => [c.id, sunucu.cihazOzeti(c.id)]),
    );
    yanitla(yanit, 200, { baslangic, ozetler });
  } else if (yol === 'POST /senkron') {
    const { islemler } = await govde(istek);
    const sonuc = sunucu.senkron(islemler);
    yaz(`senkron  gelen: ${islemler.map((i) => i.islem_id).join(' ') || '-'}  ` +
      `eklenen: ${sonuc.gonderilen}  tekrar: ${sonuc.tekrar}  kayıt: ${sonuc.kayit.length}` +
      (sonuc.degisenler.length
        ? `  değişen: ${sonuc.degisenler.map((d) => `${d.islem_id}=${d.kod ?? d.durum}`).join(' ')}`
        : ''));
    yanitla(yanit, 200, sonuc);
  } else {
    yanitla(yanit, 404, { hata: 'Böyle bir uç nokta yok' });
  }
}

createServer((istek, yanit) => {
  isle(istek, yanit).catch((hata) => {
    yaz(`hatalı istek: ${hata}`);
    yanitla(yanit, 400, { hata: String(hata) });
  });
}).listen(PORT, () => {
  console.log(`Sunucu çalışıyor. Başlangıç dosyası: ${DOSYA}`);
  console.log('Uygulamaya yazılacak adres (telefon ve bilgisayar aynı ağda olmalı):');
  for (const adresler of Object.values(networkInterfaces())) {
    for (const a of adresler ?? []) {
      if (a.family === 'IPv4' && !a.internal) console.log(`   http://${a.address}:${PORT}`);
    }
  }
});
