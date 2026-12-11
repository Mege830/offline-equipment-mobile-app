"""Tüm senaryoları calistir betiğiyle çalıştırır ve sonuçları beklenen.jsonl ile alan alan karşılaştırır.

Kullanım:  python senaryolar/denetle.py
Her alt klasörde baslangic.json, komutlar.jsonl ve beklenen.jsonl bulunur.
Bölüm 5'teki kurala uyar: fazladan alan hata değildir, eksik veya farklı alan hatadır.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

KLASOR = Path(__file__).resolve().parent
KOK = KLASOR.parent
BETIK = [str(KOK / "calistir.bat")] if os.name == "nt" else ["bash", str(KOK / "calistir.sh")]


def farklar(beklenen, gelen):
    for alan, deger in beklenen.items():
        if alan not in gelen:
            yield f"{alan} eksik"
        elif gelen[alan] != deger:
            yield f"{alan}: beklenen {deger!r}, gelen {gelen[alan]!r}"


def satirlar(metin):
    return [json.loads(s) for s in metin.splitlines() if s.strip()]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    hatali = 0
    for senaryo in sorted(p.parent for p in KLASOR.glob("*/komutlar.jsonl")):
        surec = subprocess.run(
            [*BETIK, str(senaryo / "baslangic.json"), str(senaryo / "komutlar.jsonl")],
            capture_output=True, encoding="utf-8",
        )
        gelen = satirlar(surec.stdout)
        beklenen = satirlar((senaryo / "beklenen.jsonl").read_text(encoding="utf-8"))
        hatalar = [f"satır {b['no']}: {f}" for b, g in zip(beklenen, gelen) for f in farklar(b, g)]
        if len(gelen) != len(beklenen):
            hatalar.append(f"{len(beklenen)} satır bekleniyordu, {len(gelen)} satır geldi {surec.stderr}")
        print(f"{'GEÇTİ ' if not hatalar else 'KALDI '} {senaryo.name} ({len(beklenen)} komut)")
        for h in hatalar:
            print("   ", h)
        hatali += bool(hatalar)
    return 1 if hatali else 0


if __name__ == "__main__":
    sys.exit(main())
