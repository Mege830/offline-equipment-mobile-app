// K9 - QR metni: EKP-<ekipman>-<kontrol>

const BICIM = /^EKP-([A-Za-z0-9]+)-([0-9]{2})$/;

/** Karakterlerin ASCII kodları toplamının 100'e bölümünden kalan, iki haneyle. */
export function kontrolHanesi(ekipman: string): string {
  let toplam = 0;
  for (let i = 0; i < ekipman.length; i++) toplam += ekipman.charCodeAt(i);
  return String(toplam % 100).padStart(2, '0');
}

export function qrUret(ekipman: string): string {
  return `EKP-${ekipman}-${kontrolHanesi(ekipman)}`;
}

/** QR metnindeki ekipman numarası; biçim veya kontrol hanesi yanlışsa null. */
export function qrCoz(metin: unknown): string | null {
  if (typeof metin !== 'string') return null;
  const parca = BICIM.exec(metin);
  if (!parca) return null;
  const ekipman = parca[1]!;
  return parca[2] === kontrolHanesi(ekipman) ? ekipman : null;
}
