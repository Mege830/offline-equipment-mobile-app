#!/usr/bin/env bash
# Kullanım: ./calistir.sh baslangic.json komutlar.jsonl > sonuclar.jsonl
kok="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec node --disable-warning=ExperimentalWarning "$kok/modul/src/komutSatiri.ts" "$@"
