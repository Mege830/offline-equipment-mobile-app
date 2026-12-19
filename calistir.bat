@echo off
rem Kullanim: calistir.bat baslangic.json komutlar.jsonl ^> sonuclar.jsonl
node --disable-warning=ExperimentalWarning "%~dp0modul\src\komutSatiri.ts" %*
