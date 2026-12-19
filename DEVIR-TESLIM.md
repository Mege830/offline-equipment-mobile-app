# Devir teslim notu

19 Aralık 2026. Teslim tarihi 20 Aralık 2026 (e-destek).

## Durum

- Dal `stb`. Aşağıdaki düzeltmeler `d59dde2` commitiyle pushlandı.
- Yeni APK: `teslim/ekipman-masasi.apk`. Eskisinin üzerine kurulur, tabletteki veri korunur.
- QR kararlılık düzeltmesi, yazılı durum satırı ve test rehberi eklendi. Malzemede adet klavyeyle yazılmaz, −/+ ile seçilir; yatay telefon için sıkı düzen var. APK sürümü 1.1.2; sürüm, Deneme sekmesinin altında yazar.
- Telefonda test: `araclar/test-rehberi.html` içinde uçak modu (43, 44) dışında her adım yapıldı.
- Rapordaki ekran görüntülerinde durum satırının eski hali var, testler bitince yenilenecek.
- 18 birim testi ve 5 senaryo geçiyor (`npm test`). Mobil tip denetimi temiz.

## Yapılan düzeltmeler

| Sorun | Neden | Çözüm | Dosya |
|---|---|---|---|
| QR okurken ekran iki sonuç arasında titriyordu | Karede birden çok kod olunca kamera her seferinde yalnızca birini, sırası belirsiz olarak bildiriyor. Tekrar koruması yalnızca son kodu hatırlıyordu | Okuyucu tek sonuç verip kapanır | `mobil/src/parcalar/QrOkuyucu.tsx` |
| QR çok hızlı karar veriyordu | İlk görülen kare kesin sonuç sayılıyordu | Kod çerçevede 1 sn (tanınmayan kod 2 sn) sabit kalmalı. Çerçeve dışı kod ve aynı anda görünen iki kod için uyarı yazılır, sonuç kapanmadan önce yeşil ya da kırmızı gösterilir | `mobil/src/qrKarar.ts`, `QrOkuyucu.tsx` |
| Kamera ekranın küçük bir kısmındaydı, sürekli açıktı | Kamera ana ekrana gömülüydü | **QR okut** düğmesi tam ekran kamera açar. Kod okununca kamera kapanır, telefonu sabit tutmak gerekmez | `QrOkuyucu.tsx`, `ekranlar/EkipmanEkrani.tsx` |
| Yan yana kodlardan yanlışı okunabiliyordu | QR sayfasında kodlar yakın duruyor | Karta tıklayınca kod tek başına büyür, Esc kapatır | `araclar/qr-uret.ts`, `qr-kodlari.html` |
| Malzeme ekranında kullanıcı seçimi yoktu (ödev, Arayüz 1. madde) | İşlem tanımında kullanıcı alanı olmadığı için atlanmıştı | Kişi listeden seçilir, seçilmeden düğmeler pasiftir. İşleme isteğe bağlı `kullanici` alanı eklenir | `ekranlar/MalzemeEkrani.tsx`, `metinler.ts`, `modul/src/tipler.ts`, `modul/src/cihaz.ts` |
| Raporda iki yanlış bilgi vardı | Yazım hatası | Çakışmayı varış sırası değil mantıksal saat belirler. Uygulamanın öne gelmesi tek başına senkron başlatmaz | `rapor/rapor.tex`, `rapor.pdf` |

Rapor 4 sayfa; üç ekran görüntüsü yeni arayüzle yenilendi. README de güncellendi.

## Denenenler

Emülatörde, derlenmiş APK ile:

- Aynı karede geçerli ve geçersiz kod: tek sonuç, titreme yok.
- Tek geçerli kod: ekipman paneli açılıyor, ödünç kaydediliyor.
- Elle giriş, geri tuşuyla kamerayı kapatma, kişi seçerek tüketim, yeniden açılışta kayıtların durması, senkron, geri alma uyarısı.
- Küçük telefon ve tablet düzeni.

**Denenmeyen:** yeni APK gerçek telefonda; kamera izni reddedilince çıkan yeni ekran; iPhone ve Expo Go.

## Kalan işler

1. Yeni APK'yi telefona kurup `araclar/test-rehberi.html` sayfasındaki adımları sırayla yapmak.
2. Rapora öğrenci numaralarını ve ikinci grup üyesini yazmak (`rapor/rapor.tex`, 22–26. satırlar), sonra `pdflatex rapor.tex` komutunu iki kez çalıştırmak.
3. `baslangic.json` ve `senaryolar/01-ornek` dokümandan yeniden oluşturuldu. e-destek'teki resmî dosyayla karşılaştırmak.
4. Son değişiklikleri pushlayıp e-destek'e yüklemek.

## Bilinmesi gerekenler

- **Sunucu:** `npm run sunucu` tek sekmede çalışır. `EADDRINUSE` hatası sunucunun zaten açık olduğunu gösterir. Kayıt bellektedir: sunucu kapanınca silinir, uygulamada da Deneme → Sıfırla yapılmalıdır.
- **APK derleme:** Proje yolu uzun olduğu için derleme `D:\e\modul` ve `D:\e\m` kopyasında yapılır. Değişen `src` klasörleri önce oraya kopyalanır. Adımlar README'de.
- **`kullanici` alanı:** Kurallar bu alana bakmaz. Komutta verilmezse işleme hiç eklenmez, komut satırı çıktısı değişmez.
- **QR okutma:** Karede birden çok kod varsa okuma uzar veya hiç sonuçlanmaz. Demoda kodu büyütüp tek başına gösterin.
