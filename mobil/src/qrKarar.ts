export const KARAR_SURESI = { taninan: 1000, taninmayan: 2000 } as const;
const KOPMA_SURESI = 1000;
const KARISMA_SURESI = 1200;
const EN_AZ_OKUMA = 3;

export type OkumaDurumu =
  | { asama: 'araniyor' | 'disarida' | 'karisik' }
  | { asama: 'bekleniyor' | 'kesin'; qr: string; taniniyor: boolean };

export class QrKarar {
  private aday: { qr: string; ilk: number; son: number; okuma: number } | null = null;
  private sonDegisim = -Infinity;
  private taniniyorMu: (qr: string) => boolean;

  constructor(taniniyorMu: (qr: string) => boolean) {
    this.taniniyorMu = taniniyorMu;
  }

  gor(qr: string, cercevede: boolean, an: number): OkumaDurumu {
    this.eskiyiBirak(an);
    if (!cercevede) return this.aday ? this.bekleyen() : { asama: 'disarida' };

    if (this.aday?.qr !== qr) {
      if (this.aday) this.sonDegisim = an;
      this.aday = { qr, ilk: an, son: an, okuma: 1 };
    } else {
      this.aday.son = an;
      this.aday.okuma++;
    }
    if (an - this.sonDegisim < KARISMA_SURESI) {
      this.aday.ilk = an;
      this.aday.okuma = 1;
      return { asama: 'karisik' };
    }

    const bekleyen = this.bekleyen();
    const sure = bekleyen.taniniyor ? KARAR_SURESI.taninan : KARAR_SURESI.taninmayan;
    return an - this.aday.ilk >= sure && this.aday.okuma >= EN_AZ_OKUMA
      ? { ...bekleyen, asama: 'kesin' }
      : bekleyen;
  }

  koptuMu(an: number): boolean {
    this.eskiyiBirak(an);
    return this.aday === null;
  }

  private eskiyiBirak(an: number): void {
    if (this.aday && an - this.aday.son > KOPMA_SURESI) this.aday = null;
  }

  private bekleyen() {
    const { qr } = this.aday!;
    return { asama: 'bekleniyor' as const, qr, taniniyor: this.taniniyorMu(qr) };
  }
}
