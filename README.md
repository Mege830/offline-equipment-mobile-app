# Çevrimdışı Çalışan Ekipman Uygulaması

Yazılım Laboratuvarı I, Proje III. Senkronizasyon modülü, sunucu ve mobil uygulama TypeScript ile yazılmıştır (React Native / Expo).

```
modul/        K1–K11 kurallarını içeren, arayüzden bağımsız senkronizasyon modülü
  src/        alan.ts, oynatma.ts (K3–K5), cihaz.ts (K2, K6–K11), sunucu.ts (K7), qr.ts (K9)
  test/       birim testleri
sunucu/       modülü kullanan HTTP sunucusu (GET /baslangic, POST /senkron)
mobil/        Expo uygulaması (tek bir tableti temsil eder)
  src/        uygulama.ts (durum), depo.ts (SQLite), istemci.ts (HTTP), ekranlar/, parcalar/
  modules/surec  süreci gerçekten sonlandıran küçük yerel modül (APK için)
senaryolar/   kendi test senaryolarımız ve denetle.py
araclar/      QR kodu sayfası üreticisi ve hazır qr-kodlari.html
rapor/        IEEE formatında rapor (rapor.tex, rapor.pdf)
baslangic.json  sunucunun okuduğu başlangıç dosyası
calistir.sh, calistir.bat
```

## Gereksinimler

- Node.js 22.18 veya üzeri. Node bu sürümden itibaren `.ts` dosyalarını derlemeden çalıştırır, bu yüzden modül ve sunucu için `npm install` gerekmez.
- Python 3.8 veya üzeri (yalnız `senaryolar/denetle.py` ve demo denetim betiği için).
- Mobil uygulama için telefonda **Expo Go** (SDK 58) ya da `mobil/` klasöründen derlenen APK.

## Komut satırı

```
./calistir.sh baslangic.json komutlar.jsonl > sonuclar.jsonl
calistir.bat baslangic.json komutlar.jsonl > sonuclar.jsonl
```

Testler:

```
npm test                      # birim testleri + tüm senaryolar
python senaryolar/denetle.py  # yalnız senaryolar (alan alan karşılaştırma)
```

`senaryolar/01-ornek`, e-destek'te paylaşılan 24 komutluk resmî örnektir (başlangıç dosyası, komutlar ve beklenen sonuçlar). Kökteki `baslangic.json` ise demo içindir: aynı ayarları kullanır, daha çok kullanıcı, ekipman ve malzeme içerir.

| Senaryo | Sınadığı kurallar |
| --- | --- |
| 01-ornek | Dokümandaki örnek (Bölüm 6) |
| 02-zincirleme-geri-alma | K5: geç gelen işlem birden çok işlemi geri alır. Tablet bunu sonraki senkronunda öğrenir |
| 03-yeniden-deneme | K8: 5-10-20-40-40 bekleme, `ERKEN_DENEME`, `PIL_DUSUK`, K10: kapatınca sıfırlanma |
| 04-yanit-kaybi-tekrar | K7: WIFI'de yanıt kaybı + MOBIL'de parça parça gönderim. Aynı işlem iki listede birden durur |
| 05-dogrulama-sirasi | K11 sırası, farklı ayarlar, ters cihaz numaraları, bilinmeyen cihaz |

## Sunucu

```
node sunucu/sunucu.ts                  # baslangic.json, port 4000
node sunucu/sunucu.ts baska.json 5000  # başka dosya ve port
```

Sunucu açılışta telefona yazılacak adresleri listeler. `baslangic.json` kaydedildiğinde sunucu dosyayı yeniden okur. Kayıt korunur, yeni değerler hemen geçerli olur. Uygulama değerleri açılışta, öne geldiğinde, her senkronizasyondan önce ve Deneme sekmesindeki **Değerleri yenile** düğmesiyle tazeler.

Windows güvenlik duvarı ilk çalıştırmada Node için izin isteyebilir. Telefonun bağlanabilmesi için **özel ağ** izni verilmelidir.

## Mobil uygulama

### Expo Go ile (en hızlı)

```
cd mobil
npm install
npx expo start
```

Telefon ve bilgisayar aynı Wi-Fi ağında olmalıdır. Telefonda Expo Go açılır ve terminaldeki QR okutulur. Uygulama sunucu adresini Expo'nun çalıştığı bilgisayardan tahmin eder ve ilk açılışta kendiliğinden bağlanır. Ardından tabletin hangi cihaz (T1, T2, T3) olduğu seçilir.

Expo Go ile ilgili iki sınır:

- **Yazım sırasında kapanma:** Expo Go'da süreç Expo Go'ya ait olduğundan uygulama yalnızca JavaScript ortamını yeniden başlatabilir. Veri tabanı işlemi yine yarıda kalır ve geri alınır. Gerçek süreç sonlandırma (`Process.killProcess`) APK'dadır.
- Expo Go, uygulamayı her açılışta bilgisayardaki Metro sunucusundan yükler. Telefon uçak modundayken uygulamayı kapatıp açmak için APK gerekir. Expo Go ile çevrimdışı çalışmayı denemek için Deneme sekmesinde ağı **Yok** yapmak yeterlidir.

### APK ile (demo için önerilen)

Hazır APK: `teslim/ekipman-masasi.apk` (arm64 telefonlar ve x86_64 emülatör). Telefona kopyalayıp kurun ("bilinmeyen kaynaklar" izni gerekir). İlk açılışta sunucu penceresinde yazan adresi girin. Emülatörde adres `http://10.0.2.2:4000` olur. APK, JavaScript paketini içinde taşır: Metro gerekmez, telefon uçak modundayken de açılır. Sunucu yalnızca senkronizasyon için gerekir.

Yeniden derlemek için:

```
cd mobil
npx expo prebuild -p android
cd android
gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,x86_64
```

Çıktı: `mobil/android/app/build/outputs/apk/release/app-release.apk`. Windows'ta iki engel vardır:

- Proje yolunda Türkçe karakter ve boşluk var (`Masaüstü`). `modul` ve `mobil` klasörlerini kardeş olarak kısa bir yola kopyalayın (ör. `D:\e\modul` ve `D:\e\m`). Metro `../modul` yolunu kullandığı için ikisi yan yana durmalıdır.
- CMake'in nesne dosyası yolları 260 karakteri aşar ve ninja `Filename longer than 260 characters` hatası verir. `prebuild` sonrasında `android/app/build.gradle` içindeki `defaultConfig { ... }` bloğuna şu satırı ekleyin:

  ```
  externalNativeBuild { cmake { arguments "-DCMAKE_OBJECT_PATH_MAX=240" } }
  ```

  Bu ayar, CMake'in uzun nesne yollarını kısaltmasını sağlar.

### Ekranlar

- **Ekipman:** **QR okut** kamerayı tam ekran açar, kod çerçevede yaklaşık 1 saniye sabit kalınca okunur ve kamera kapanır. Ekipmanın durumuna göre *Ödünç ver* veya *İade al* kendiliğinden seçilir. Ödünç vermek için kişiye, iade için *İade al*'a dokunmak yeterlidir. Emülatör için **Elle gir** ile QR metni yazılabilir.
- **Malzeme:** Malzeme ve işlemi yapan kişi listeden seçilir, adet −/+ ile ayarlanır (basılı tutunca hızlı değişir), *Kullan* veya *Stok ekle*.
- **Kayıtlar:** Son senkronizasyonun sonucu (gönderilen, tekrar, alınan, beklemede) ve tüm işlemler: `YEREL` (amber), `KABUL` (yeşil), `RED` (kırmızı, üstü çizili).
- **Deneme:** Ağ türü ve pil düzeyi elle seçilir (*Sistem* işletim sisteminden okunan değere döner), yanıt kaybı ve yazım sırasında kapanma tetiklenir, kendiliğinden senkron açılıp kapatılır, cihaz sıfırlanır.

Durum satırı her ekranda cihazı, ağı, pili ve bekleyen işlem sayısını gösterir. Senkron düğmesi bekleme süresince geri sayar. Senkronizasyonu engelleyen neden (bağlantı yok, pil düşük, bekleme süresi) kalktığında senkronizasyon kendiliğinden denenir. Geri alınan işlemler ayrı bir uyarı penceresinde, kodlarıyla listelenir.

### QR kodları

`araclar/qr-kodlari.html` tarayıcıda açılıp ekrandan okutulabilir ya da yazdırılabilir. Ekrandan okuturken karta tıklanır: kod tek başına büyür, kamera yandaki kodu okumaz. Sayfada her ekipmanın kodu ile üç hatalı örnek bulunur: kontrol hanesi yanlış, biçimi yanlış ve kayıtlı olmayan ekipman. Başlangıç dosyası değişirse sayfa yeniden üretilir:

```
cd araclar
npm install
node qr-uret.ts
```

## Demo akışı (öneri)

1. `node sunucu/sunucu.ts` çalıştırılır, uygulama açılıp T1 seçilir.
2. E1 okutulur, bir öğrenciye dokunulur: kart amber renkte `YEREL` görünür, durum satırında bekleyen 1 olur.
3. **Senkron:** kart yeşil `KABUL` olur, şeritte "gönderilen 1" yazar.
4. Deneme → Ağ **Yok**, E2 ödünç verilir, Senkron → `BAGLANTI_YOK`, düğme 5 sn geri sayar. Ağ **Sistem** yapılınca senkronizasyon kendiliğinden olur.
5. Çakışma için ikinci bir tablet gerekir (ikinci telefon ya da emülatör, T3 seçilir). T3'te ağ **Yok** iken E3 bir öğrenciye verilir. T1'de E3 başka birine verilip senkronize edilir. T3 bağlantıya dönünce senkronize olur. T3'ün işleminin saati daha küçük olduğu için sıraya önce girer. T1 bir sonraki senkronizasyonda **geri alınan işlem** uyarısını görür.
6. **Yanıt kaybı** açılıp Senkron: `YANIT_KAYBI`, birkaç saniye sonra kendiliğinden yeniden denenir ve işlemler `tekrar` sayılır.
7. **Yazım sırasında kapanma** açılıp bir işlem yapılır: uygulama kapanır. Yeniden açılınca işlemin kaydedilmediği ve saatin değişmediği görülür.
8. `baslangic.json` içinde örneğin `OGRENCI.en_fazla_ekipman` 2'den 1'e indirilip kaydedilir. Deneme → **Değerleri yenile** sonrası ikinci ödünç `LIMIT_ASIMI` alır.

## Yorum gerektiren noktalar

- **`ZATEN_ODUNCTE`:** Doküman "ekipman başka birindedir" der. Ekipman boşta değilse (aynı kullanıcıda olsa bile) bu kod döner.
- **`sonraki_deneme`:** Sıfırlandığında 0 değerini alır.
- **Yerel görünüm:** Yanıtı kaybolan gönderimden sonra aynı işlem hem bilinen kayıtta hem bekleyen listede bulunabilir. İşlem numarasına göre bir kez sayılır.
- **Mobilde ağ hatası:** Sunucuya hiç ulaşılamaması ile yanıtın alınamaması cihaz açısından ayırt edilemez. İkisi de `YANIT_KAYBI` sayılır ve bekleme süresi uygulanır.
- **Tüketim ve stok ekleme:** Doküman bu işlemlerde "kullanıcı ve malzeme listeden seçilmelidir" der, ama `TUKET` ve `STOK_EKLE` işlemlerinin alanlarında kullanıcı yoktur. Uygulamada ikisi de listeden seçilir. Seçilen kişi işleme isteğe bağlı `kullanici` alanı olarak eklenir ve Kayıtlar'da görünür. Kurallar bu alana bakmaz.

Bu noktalar, yanıtı forumda netleşirse kolayca değiştirilebilir.

Modül, kuralları dokümandan bağımsız olarak yeniden yazan bir Python gerçeklemesiyle 500 rastgele senaryoda (61 967 komut) karşılaştırılmış ve hiç fark çıkmamıştır.
