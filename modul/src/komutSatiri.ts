// Kullanım: node komutSatiri.ts baslangic.json komutlar.jsonl > sonuclar.jsonl

import { readFileSync } from 'node:fs';
import { Simulasyon } from './simulasyon.ts';

const [baslangicYolu, komutYolu] = process.argv.slice(2);
if (!baslangicYolu || !komutYolu) {
  console.error('Kullanım: calistir <baslangic.json> <komutlar.jsonl>');
  process.exit(2);
}

/** UTF-8 okur; Windows düzenleyicilerinin dosya başına eklediği BOM'u atar. */
const oku = (yol: string) => readFileSync(yol, 'utf8').replace(/^\uFEFF/, '');

const simulasyon = new Simulasyon(JSON.parse(oku(baslangicYolu)));
const satirlar = oku(komutYolu)
  .split('\n')
  .filter((satir) => satir.trim() !== '')
  .map((satir) => JSON.stringify(simulasyon.calistir(JSON.parse(satir))));

process.stdout.write(satirlar.map((satir) => satir + '\n').join(''));
