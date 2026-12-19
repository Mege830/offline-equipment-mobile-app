// Demo için QR sayfası üretir.  Kullanım: cd araclar && npm install && node qr-uret.ts [baslangic.json]
// Çıktı: qr-kodlari.html (tarayıcıda açılıp ekrandan okutulabilir ya da yazdırılabilir)

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { kontrolHanesi, qrUret } from '../modul/src/index.ts';
import type { BaslangicDosyasi } from '../modul/src/index.ts';

const yol = (goreli: string) => fileURLToPath(new URL(goreli, import.meta.url));
const baslangic: BaslangicDosyasi = JSON.parse(
  readFileSync(process.argv[2] ?? yol('../baslangic.json'), 'utf8').replace(/^﻿/, ''),
);

async function kart(qr: string, ad: string, not = ''): Promise<string> {
  const svg = await QRCode.toString(qr, { type: 'svg', margin: 2, errorCorrectionLevel: 'M' });
  return `<figure tabindex="0"${not ? ' class="hatali"' : ''}>${svg}<figcaption><b>${ad}</b><code>${qr}</code>${not && `<em>${not}</em>`}</figcaption></figure>`;
}

const gecerli = await Promise.all(baslangic.ekipmanlar.map((e) => kart(qrUret(e.id), e.ad)));

const ilk = baslangic.ekipmanlar[0]!.id;
const yanlisHane = String((Number(kontrolHanesi(ilk)) + 1) % 100).padStart(2, '0');
const hatali = await Promise.all([
  kart(`EKP-${ilk}-${yanlisHane}`, 'Kontrol hanesi hatalı', 'QR_GECERSIZ beklenir'),
  kart('LAB-123', 'Biçimi hatalı', 'QR_GECERSIZ beklenir'),
  kart(qrUret('E99'), 'Kayıtlı olmayan ekipman', 'BULUNAMADI beklenir'),
]);

const sayfa = `<!doctype html>
<html lang="tr">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ekipman QR kodları</title>
<style>
  body { font: 16px/1.4 system-ui, sans-serif; margin: 24px; color: #121a26; background: #fff; }
  h1 { font-size: 22px; margin: 0 0 4px; } h2 { font-size: 18px; margin: 32px 0 4px; }
  section { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; margin-top: 12px; }
  figure { margin: 0; padding: 12px; border: 1px solid #dbe0e7; border-radius: 12px; text-align: center; break-inside: avoid; }
  figure.hatali { border: 2px dashed #d13438; }
  figure { cursor: zoom-in; }
  figure.buyuk { position: fixed; inset: 0; z-index: 1; display: grid; place-content: center; border: 0; border-radius: 0; background: #fff; cursor: zoom-out; }
  figure.buyuk svg { width: min(70vw, 70vh); max-width: none; }
  @media print { .ipucu { display: none; } }
  svg { width: 100%; max-width: 220px; height: auto; }
  figcaption { display: grid; gap: 2px; } code { font-size: 15px; } em { color: #a01c1c; font-style: normal; font-size: 14px; }
</style>
<h1>Ekipman QR kodları</h1>
<p class="ipucu">Ekrandan okuturken karta tıklayın: kod tek başına büyür, kamera yandaki kodu okumaz. Yeniden tıklayınca ya da Esc ile kapanır.</p>
<section>${gecerli.join('')}</section>
<h2>Hatalı örnekler</h2>
<section>${hatali.join('')}</section>
<script>
  const kartlar = [...document.querySelectorAll('figure')];
  const degistir = (k) => { const acik = k.classList.contains('buyuk'); kartlar.forEach((x) => x.classList.remove('buyuk')); if (!acik) k.classList.add('buyuk'); };
  kartlar.forEach((k) => { k.onclick = () => degistir(k); });
  document.onkeydown = (o) => {
    if (o.key === 'Escape') kartlar.forEach((x) => x.classList.remove('buyuk'));
    if (o.key === 'Enter' && document.activeElement.matches('figure')) degistir(document.activeElement);
  };
</script>
</html>
`;
writeFileSync(yol('qr-kodlari.html'), sayfa);
console.log(`${gecerli.length} geçerli, ${hatali.length} hatalı kod yazıldı: ${yol('qr-kodlari.html')}`);
