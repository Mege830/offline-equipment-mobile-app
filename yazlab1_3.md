**Kocaeli** **Üniversitesi** **Bilgisayar** **Mühendisliği** **Bölümü** Yazılım Laboratuvarı I, 2026–2027 Güz, Proje III

## Çevrimdışı Çalışan Ekipman Uygulaması

Yerel Kayıt, Senkronizasyon ve Uygulama Yaşam Döngüsü

Başlangıç tarihi 30/11/2026 Teslim tarihi 20/12/2026

Grup En fazla 2 kişi Programlama dili Kotlin (Android), Dart (Flutter) veya TypeScript (React Native) Arayüz Mobil uygulama (Android veya iOS)

# 1 Senaryo

Yeni kurulan bir üniversitenin laboratuvarlarında geliştirme kartları, Raspberry Pi bilgisayarlar ve VR gözlükleri gibi ekipmanlar öğrencilere ödünç verilmektedir. Aynı yerlerden 3B yazıcı filamenti ve microSD kart gibi sarf malzemeleri de dağıtılmaktadır. Her laboratuvarda bir tablet bulunmaktadır. Görevli, ekipmanın üzerindeki QR kodunu tabletin kamerasıyla okutarak ödünç verme ve iade işlemini kaydetmektedir.

Tabletler zor koşullarda çalışmaktadır. Bodrum kattaki laboratuvarlarda bağlantı sık sık kesilmekte, bazı tabletler yalnızca kotası sınırlı mobil veriyle bağlanmaktadır. Pil azaldığında ağ kullanımı ertelenmekte, işletim sistemi uygulamayı istediği an kapatabilmektedir. Bağlantı yokken iki tablet aynı ekipmanı farklı öğrencilere ödünç verebilir. Tabletler sunucuyla eşitlendiğinde çelişen kayıtlardan hangisinin geçerli olduğuna her yerde aynı biçimde karar verilmelidir.

Sizden istenen, bu kuralları uygulayan ve arayüzden bağımsız çalışan bir **senkronizasyon** **modülü**, bu modülü kullanan bir **sunucu** ve bir **mobil** **uygulama** geliştirmenizdir. Arayüz için kullanılacak kütüphane serbesttir.

Modül bir başlangıç dosyası ile bir komut dosyası okur ve her komut için bir sonuç satırı yazar. Komut satırında gerçek telefon ve ağ kullanılmaz, sunucu ve tabletler aynı programın içinde birer nesne olarak çalışır. Mobil uygulama ise tek bir tableti temsil etmekte ve sunucuya ağ üzerinden bağlanmaktadır.

| **2** **Temel** | **kavramlar** |
| --- | --- |
| Kavram | Anlamı |
| Cihaz | Mobil uygulamanın çalıştığı tablet. Her cihazın bir numarası vardır (K3). |
| İşlem | Ödünç verme, iade alma, malzeme tüketme veya stok ekleme kaydı (K4). |
| İşlem numarası | İşlemi kaydeden cihaz ile o cihazdaki sıra numarasından oluşan ad, örneğin `T1-3` |
|  | (K2). |
| Mantıksal saat | Gerçek saatten bağımsız, her yeni işlemde 1 artan sayaç. Lamport saati olarak dabilinir (K2). |
| Toplam sıra | Tüm işlemleri sunucuda ve her cihazda aynı sıraya koyan kural (K3). |
| Ödünç sınırı | Bir kullanıcının aynı anda elinde tutabileceği en fazla ekipman sayısı (K4). |
| Sarf malzemesi | Kullanıldıkça biten ve geri alınmayan malzeme, örneğin filament (K4). |
| Stok | Bir sarf malzemesinden kalan adet (K4). |
| Yeniden oynatma | Durumun, işlem listesinin baştan ve sırayla uygulanmasıyla hesaplanması (K5). |
| Geri alınan işlem | Önce kabul edilen, sonra sıraya daha önce giren bir işlem yüzünden reddedilen işlem |
|  | (K5). |
| Çevrimdışı çalışma | Cihazın sunucuya bağlı değilken işlem kaydetmeye devam etmesi (K6). |
| Bekleyen işlem | Cihazda kaydedilmiş, sunucuya henüz ulaşmamış işlem (K6). |
| Bilinen kayıt | Cihazın son başarılı senkronizasyonda sunucudan aldığı işlem listesi (K6). |
| Yerel görünüm | Cihazın bilinen kayıttan ve bekleyen işlemlerinden hesapladığı durum (K6). |

| Kavram | Anlamı |
| --- | --- |
| Sunucu kaydı | Sunucuya ulaşmış tüm işlemlerin listesi (K7). |
| Senkronizasyon | Cihazın bekleyen işlemlerini sunucuya göndermesi ve sunucu kaydını alması (K7). |
| Yanıt kaybı | Sunucunun isteği işlediği, ama cihazın yanıtı alamadığı durum (K7). |
| Tekrar gönderim | Yanıtı alınamayan işlemlerin sonraki senkronizasyonda yeniden gönderilmesi.Sunucu bu işlemleri bir kez uygular (K7). |
| Mobil veri sınırı | Cihaz mobil veriye bağlıyken bir senkronizasyonda gönderilebilecek en fazla işlemsayısı (K7). |
| Ağ türü | Cihazın bağlantısı: Wi-Fi, mobil veri veya bağlantı yok (K8). |
| Simülasyon zamanı | Modülde tüm cihazlar için ortak olan, saniye cinsinden zaman (K8). |
| Üstel geri çekilme | Her başarısız denemeden sonra bir sonraki denemeye kadar beklenen sürenin ikikatına çıkması (K8). |
| Hata sayısı | Cihazın art arda yaşadığı ağ hatası sayısı. Bekleme süresi bu sayıya göre hesaplanır(K8). |
| QR metni | Ekipmanın üzerindeki QR kodundan okunan metin (K9). |
| Kontrol hanesi | QR metninin yanlış okunduğunu anlamaya yarayan iki haneli sayı (K9). |
| Yaşam döngüsü | Uygulamanın açılıp çalışması ve kapanması. Uygulamayı işletim sistemi dekapatabilir (K10). |
| Atomik yazım | Birlikte değişmesi gereken verilerin ya hepsinin ya hiçbirinin yazılması (K10). |
| Yerel veri tabanı | Mobil uygulamanın verileri tablette, uygulama kapatılınca silinmeyecek biçimdesakladığı veri tabanı (K10). |

# 3 Alan modeli

Ayarlar, roller, kullanıcılar, ekipmanlar, malzemeler ve cihazlar başlangıç dosyasından okunur ve kodun içine sabit olarak yazılmamalıdır. Aşağıdaki tablolar örnek dosyadaki değerleri göstermektedir.

| Ayar | Anlamı |  | Örnek |
| --- | --- | --- | ---: |
| `pil_esigi` | Bu değerin altındaki pilde senkronizasyon ertelenir (K8) |  | 20 |
| `mobil_paket` | Mobil veride bir senkronizasyonda gönderilecek en fazla işlem | (K7) | 2 |
| `ilk_bekleme_sn` | İlk ağ hatasından sonraki bekleme süresi (K8) |  | 5 |
| `en_fazla_bekleme_sn` | Bekleme süresinin üst sınırı (K8) |  | 40 |

Rol `en_fazla_ekipman`

OGRENCI 2 ARASTIRMACI 4

**Kullanıcı.** `id`, `ad`, `rol`. **Ekipman.** `id`, `ad`. **Malzeme.** `id`, `ad`, `stok`. **Cihaz.** `id`, `no`, `ad`.

Başlangıçta tüm ekipmanlar boştadır ve sunucu kaydı boştur. Her cihaz açıktır, ağ türü `WIFI`, pil düzeyi 100 ve saati 0’dır. Simülasyon zamanı 0 saniyedir.

**İşlem.** `islem_id`, `cihaz`, `saat`, `tur` ve türe göre şu alanlar bulunmaktadır:

| Tür | Alanlar |  | Anlamı |
| --- | --- | --- | --- |
| `ODUNC` | `ekipman`, | `kullanici` | Ekipman kullanıcıya ödünç verilir. |
| `IADE` | `ekipman` |  | Ekipman geri alınır. |
| `TUKET` | `malzeme`, | `adet` | Malzemeden adet kadar kullanılır. |
| `STOK_EKLE` | `malzeme`, | `adet` | Malzeme stoğuna adet kadar eklenir. |

`ODUNC` ve `IADE` işlemlerinde ekipman, QR metninden çözülerek bulunur (K9). Bir işlem şu durumlardan birindedir:

Durum Anlamı `YEREL` İşlem cihazda kayıtlıdır, sunucuya henüz ulaşmamıştır.

`KABUL` İşlem sunucu kaydındadır ve toplam sırada uygulanabilmiştir. `RED` İşlem sunucu kaydındadır ama toplam sırada uygulanamamıştır. Hata kodu verilir.

# 4 Kurallar

**K1.** **Temel** **kontroller**

- Komuttaki cihaz başlangıç dosyasında yoksa `BULUNAMADI` döner.
- `TUKET` ve `STOK_EKLE` işlemlerinde `adet` 1 veya daha büyük bir tam sayı olmalıdır. Değilse `GECERSIZ_DEGER` döner.
- Simülasyon zamanı geri alınamaz. Yeni zaman mevcut zamandan küçükse `ZAMAN_GERI` döner.
- Komut dosyası biçim olarak geçerli kabul edilir. Alan eksikliği ve tanımsız tür denetlenmez.

**K2.** **Mantıksal** **saat** **ve** **işlem** **numarası**

Her cihazın 0’dan başlayan bir saati ve bir işlem sayacı vardır. Cihaz yeni bir işlemi kaydettiğinde saat 1 artar ve işlemin saati bu değer olur. Sayaç da 1 artar ve işlem numarası cihaz ile sayaçtan oluşur: `T1-1`, `T1-2`, . . . Reddedilen işlem saati ve sayacı artırmaz.

Başarılı bir senkronizasyondan sonra cihazın saati şu değeri alır:

yeni saat = en büyük(cihazın saati_,_ sunucu kaydındaki en büyük işlem saati)

Örnek: T2’nin saati 2’dir, sunucu kaydındaki en büyük saat 5’tir. Senkronizasyondan sonra T2’nin saati 5 olur ve T2’nin sonraki işleminin saati 6 olur.

**K3.** **Toplam** **sıra**

İşlemler şu sırayla dizilir: önce saati küçük olan, saat eşitse cihaz numarası küçük olan. Aynı cihazın iki işleminin saati eşit olamaz. Sunucu ve tüm cihazlar aynı sırayı kullanır. Gerçek saat ve işlemin sunucuya ulaşma sırası sıralamada kullanılmaz.

Örnek: `T2-1` (saat 1), `T1-2` (saat 2) ve `T1-1` (saat 1) işlemlerinin sırası `T1-1`, `T2-1`, `T1-2` olur.

**K4.** **İşlem** **kuralları**

Bir işlem, o ana kadarki durum üzerinde aşağıdaki sırayla denetlenir. İlk başarısız adımın kodu döner. Reddedilen işlem durumu değiştirmez.

Tür Kontrol sırası Kabul edilirse `ODUNC` `BULUNAMADI`: ekipman veya kullanıcı yok. `ZATEN_ODUNCTE`: ekipman Ekipman kullanıcıya geçer.

başka birindedir. `LIMIT_ASIMI`: kullanıcının elindeki ekipman sayısı rolünün `en_fazla_ekipman` değerine ulaşmıştır.

`IADE` `BULUNAMADI`: ekipman yok. `ODUNCTE_DEGIL`: ekipman zaten boşta- Ekipman boşa çıkar. dır.

`TUKET` `BULUNAMADI`: malzeme yok. `STOK_YETERSIZ`: stok adetten azdır. Stok adet kadar azalır. `STOK_EKLE` `BULUNAMADI`: malzeme yok. Stok adet kadar artar.

**K5.** **Yeniden** **oynatma**

Durum bir işlem listesinden hesaplanır. Hesap başlangıç durumundan başlar, işlemler K3’teki sırayla K4’e göre tek tek uygulanır. Bir işlemin kabul veya reddi, sırada kendisinden önce gelen işlemlere bağlıdır.

Listeye sonradan daha küçük saatli bir işlem eklenebilir. Yeni işlem sıranın ortasına girer ve kendisinden sonraki işlemlerin sonucunu değiştirebilir. Daha önce kabul edilmiş bir işlem bu yolla reddedilirse geri alınan işlem olur.

Örnek: Sunucu kaydında T1’in saati 2 olan ödünç işlemi kabul edilmiştir. Çevrimdışı olan T3, aynı ekipmanı saati 1 olan bir işlemle başka birine ödünç vermiştir. T3 senkronizasyon yapınca onun işlemi sıraya önce girer ve T1’in işlemi `ZATEN_ODUNCTE` ile reddedilir.

**K6.** **Yerel** **görünüm** **ve** **çevrimdışı** **çalışma**

Cihaz, bilinen kaydını ve bekleyen işlemlerini birlikte K5’e göre oynatarak yerel görünümünü hesaplar. Yeni bir işlem önce bu görünüme göre K4 ile denetlenir.

- İşlem geçersizse hemen reddedilir ve kaydedilmez.
- İşlem geçerliyse `YEREL` durumuyla bekleyen işlemlerin sonuna eklenir. Denetim cihaz bağlı olmasa da yapılır. Yerel olarak kabul edilen bir işlem, sunucuda başka cihazların işlemleriyle birlikte oynatıldığında reddedilebilir.

Örnek: T1, E1’i ödünç vermiş ve senkronizasyon yapmıştır. T2 hiç senkronizasyon yapmamıştır ve yerel görünümünde E1 boştadır. T2’de E1’i ödünç verme işlemi yerel olarak kabul edilir.

**K7.** **Senkronizasyon**

Senkronizasyon, K11’deki kontrollerden geçerse aşağıdaki adımlarla yapılır.

1. Gönderilecek işlemler seçilir. Ağ türü `WIFI` ise tüm bekleyen işlemler, `MOBIL` ise bekleyen listesinin başından en fazla `mobil_paket` işlem gönderilir.
2. Sunucu, kaydında zaten bulunan işlem numaralarını tekrar olarak sayar ve kayda eklemez. Diğer işlemleri kayda ekler.
3. Sunucu, kaydın tamamını K5’e göre baştan oynatır ve her işlemin durumunu belirler.
4. Cihaz yanıtı alır. Gönderilen işlemler bekleyen listesinden çıkar, bilinen kayıt sunucu kaydının tamamı olur, saat K2’ye göre güncellenir ve yeniden deneme durumu sıfırlanır (K8).

**Yanıt** **kaybı.** Sunucu 2. ve 3. adımları yapar, 4. adım yapılmaz ve `YANIT_KAYBI` döner. Cihazın bekleyen işlemleri, bilinen kaydı ve saati değişmez. Yanıt kaybı bir ağ hatasıdır (K8). Sonraki senkronizasyonda aynı işlemler yeniden gönderilir ve sunucu bunları 2. adıma göre tekrar sayar. Örnek: T2 mobil veriye bağlıdır ve üç bekleyen işlemi vardır, `mobil_paket` 2’dir. Yanıt kaybı olursa ilk iki işlem sunucuya eklenir. Bir sonraki başarılı senkronizasyonda gönderilen 0, tekrar 2 olur ve üçüncü işlem beklemede kalır.

**K8.** **Ağ,** **pil** **ve** **yeniden** **deneme**

Her cihazın bir ağ türü (`WIFI`, `MOBIL` veya `YOK`) ve 0 ile 100 arasında bir pil düzeyi vardır. Modülde tüm cihazlar için ortak bir simülasyon zamanı bulunur.

- Ağ türü `YOK` ise senkronizasyon `BAGLANTI_YOK` ile başarısız olur.
- Pil düzeyi `pil_esigi` değerinin altındaysa senkronizasyon `PIL_DUSUK` ile ertelenir ve ağ hatası sayılmaz.
- `BAGLANTI_YOK` ve `YANIT_KAYBI` ağ hatasıdır. Her ağ hatasında cihazın hata sayısı 1 artar ve bir sonraki deneme zamanı belirlenir:

(︂ )︂ bekleme = en küçük `ilk_bekleme_sn` _×_ 2<sup>hata</sup> sayısı_−_1_,_ `en_fazla_bekleme_sn`

sonraki deneme = şimdiki zaman + bekleme

- Simülasyon zamanı sonraki deneme zamanından küçükse senkronizasyon `ERKEN_DENEME` ile redde- dilir. Hata sayısı değişmez.
- Başarılı senkronizasyon hata sayısını ve sonraki deneme zamanını sıfırlar. Örnek ayarlarla bekleme süreleri şöyledir:

Hata sayısı 1 2 3 4 5 ve üzeri Bekleme (sn) 5 10 20 40 40

**K9.** **QR** **metni**

`ODUNC` ve `IADE` işlemlerinde ekipman, `EKP-<ekipman>-<kontrol>` biçimindeki QR metniyle verilir. Kontrol hanesi, ekipman numarasındaki karakterlerin ASCII kodları toplamının 100’e bölümünden kalandır ve iki haneyle yazılır.

Örnek: `E1` için 69 + 49 = 118, kalan 18’dir ve QR metni `EKP-E1-18` olur. Ekipman numaraları harf ve rakamdan oluşur, tire ve Türkçe karakter içermez. Biçim yanlışsa veya kontrol hanesi tutmuyorsa `QR_GECERSIZ` döner. Kontrol hanesi tutan ama başlangıç dosyasında olmayan ekipman K4’e göre `BULUNAMADI` alır.

**K10.** **Uygulama** **yaşam** **döngüsü**

Uygulama kapatılıp yeniden açılabilir. Kapalı cihazda işlem ve senkronizasyon `CIHAZ_KAPALI` ile reddedilir. Kapalı cihazı kapatmak veya açık cihazı açmak durumu değiştirmez ve TAMAM döner. Cihazın verileri ikiye ayrılır:

- **Yerel** **veri** **tabanında** **tutulanlar** uygulama kapanınca korunur: bekleyen işlemler, bilinen kayıt, saat ve işlem sayacı.
- **Bellekte** **tutulanlar** uygulama kapanınca sıfırlanır: hata sayısı ve sonraki deneme zamanı. Uygulama yeniden açıldığında senkronizasyonu hemen deneyebilir.

Ağ türü ve pil düzeyi cihaza aittir ve uygulama kapanınca değişmez. **Yazım** **sırasında** **kapanma.** İşlem tüm kontrollerden geçtikten sonra yerel veri tabanına yazılırken uygulama kapanabilir. O zaman `UYGULAMA_KAPANDI` döner ve cihaz kapalı duruma geçer. İşlem kaydedilmez, saat ve sayaç artmaz. İşlem, saat ve sayaç tek bir atomik yazımla kaydedilmelidir. Örnek: T3’ün hata sayısı 2, sonraki deneme zamanı 16. saniyedir. Uygulama 12. saniyede kapatılıp açılır. Hata sayısı 0 olur ve T3 senkronizasyonu hemen deneyebilir. Bekleyen işlemleri ve saati değişmez.

**K11.** **Doğrulama** **sırası**

Komut Sıra `islem` `BULUNAMADI` (cihaz), `CIHAZ_KAPALI`, `GECERSIZ_DEGER`, `QR_GECERSIZ`, yerel

görünüme göre K4’teki kodlar, ardından yazım sırasında kapanma varsa

`UYGULAMA_KAPANDI` `senkron` `BULUNAMADI` (cihaz), `CIHAZ_KAPALI`, `ERKEN_DENEME`, `BAGLANTI_YOK`,

`PIL_DUSUK`, ardından yanıt kaybı varsa `YANIT_KAYBI` `zaman` `ZAMAN_GERI`

`cihaz_durumu`, `kapat`, `ac`, `sorgu` `BULUNAMADI` (cihaz)

# 5 Dosya biçimleri

Modül girdi olarak bir başlangıç dosyası ve bir komut dosyası alır. Çıktı olarak her komut için bir sonuç satırı üretir. Proje klasörünün kökündeki `calistir.sh` ve `calistir.bat` betikleri şu biçimde çağrılır:

```
./calistir.sh baslangic.json komutlar.jsonl > sonuclar.jsonl
```

**Başlangıç** **dosyası** JSON biçimindedir. Alanlar: `ayarlar`, `roller`, `kullanicilar`, `ekipmanlar`, `malzemeler`, `cihazlar`. Aşağıdaki kısaltılmış örnekte her listeden yalnızca bir öğe gösterilmiştir. Tam örnek e-destek’teki `baslangic.json` dosyasındadır.

```
{ "ayarlar": { "pil_esigi": 20, "mobil_paket": 2, "ilk_bekleme_sn": 5, "en_fazla_bekleme_sn": 40 },"roller": { "OGRENCI": { "en_fazla_ekipman": 2 }, ... },
"kullanicilar": [ { "id": "u1", "ad": "Ayşe Kaya", "rol": "OGRENCI" }, ... ],"ekipmanlar": [ { "id": "E1", "ad": "STM32 geliştirme kartı" }, ... ],
"malzemeler": [ { "id": "M1", "ad": "PLA filament makarası", "stok": 2 }, ... ],
"cihazlar": [ { "id": "T1", "no": 1, "ad": "Gömülü sistemler laboratuvarı tableti" }, ... ] }
```

**Komut** **dosyası** JSON Lines biçimindedir. Her satır bir komuttur ve komutlar sırayla işlenir.

| Komut |  | Alanlar |  |
| --- | --- | --- | --- |
| `zaman` |  | `saniye`: | yeni simülasyon zamanı |

`cihaz_durumu` `cihaz`, `ag` (`WIFI`, `MOBIL` veya `YOK`) ve `pil`. Yalnızca verilen alanlar değişir. `islem` `cihaz`, `tur` ve türe göre alanlar. `ODUNC`: `qr`, `kullanici`. `IADE`: `qr`. `TUKET` ve `STOK_EKLE`:

`malzeme`, `adet`. `kapanma` alanı `true` ise uygulama yazım sırasında kapanmış sayılır. `senkron` `cihaz`. `yanit_kayip` alanı `true` ise yanıt kaybı yaşanmış sayılır.

| `kapat`, | `ac` | `cihaz` |  |
| --- | --- | --- | --- |
| `sorgu` |  | `yer`: bir | cihaz veya `SUNUCU` |

```
{"komut":"cihaz_durumu","cihaz":"T3","ag":"YOK"}
{"komut":"islem","cihaz":"T3","tur":"ODUNC","qr":"EKP-E2-19","kullanici":"u3"}
{"komut":"islem","cihaz":"T1","tur":"TUKET","malzeme":"M1","adet":1,"kapanma":true}{"komut":"senkron","cihaz":"T2","yanit_kayip":true}
```

**Sonuç** **dosyası** JSON Lines biçimindedir. Komut başına bir satır, aynı sırada üretilir. Her satırda `no` (1’den başlayan komut sırası), `komut` ve `durum` (`TAMAM` veya `RED`) bulunur. `RED` satırlarında `kod` bulunur. `TAMAM` satırlarındaki ek alanlar:

| Komut | Alanlar |  |
| --- | --- | --- |
| `islem` | `islem_id`, `saat` |  |
| `senkron` | Aşağıdaki ikinci | tablodadır. |

`sorgu` cihaz `acik`, `saat`, `ekipmanlar`: {ekipman: kullanıcı veya `null`}, `stok`: {malzeme: adet}, `bekleyen`:

\[işlem numaraları\], `sonraki_deneme`. Ekipman ve stok yerel görünümdendir.

`sorgu` sunucu `ekipmanlar`, `stok`, `islemler`: \[{`islem_id`, `saat`, `durum`, varsa `kod`}\] toplam sırayla

| Diğerleri | Ek alan yoktur. |  |
| --- | --- | --- |

`senkron` alanı Anlamı

`gonderilen` Kayda yeni eklenen işlem sayısı `tekrar` Kayıtta zaten bulunan ve eklenmeyen işlem sayısı

`alinan` Başka cihazlardan ilk kez alınan işlem sayısı `saat` Cihazın yeni saati (K2)

`kalan` Senkronizasyondan sonra beklemede kalan işlem sayısı `sonuclar` Gönderilen ve tekrar sayılan işlemler, bekleyen listesindeki sırayla: \[{`islem_id`, `durum`, varsa

`kod`}\] `degisenler` Senkronizasyondan önce kayıtta olan ve durumu veya kodu değişen işlemler, toplam sırayla,

aynı biçimde

```
{"no":4,"komut":"islem","durum":"RED","kod":"QR_GECERSIZ"}
{"no":16,"komut":"senkron","durum":"TAMAM","gonderilen":0,"tekrar":2,"alinan":2,"saat":3,"kalan":1,"sonuclar":[{"islem_id":"T2-1","durum":"KABUL"},{"islem_id":"T2-2","durum":"RED","kod":"
ZATEN_ODUNCTE"}],"degisenler":[]}
```

Gizli testler farklı başlangıç ve komut dosyalarıyla hazırlanacaktır. Üretilen her satır beklenen satırla alan alan karşılaştırılacaktır. Fazladan alan hata sayılmayacaktır. Eksik veya farklı alan hata sayılacaktır.

# 6 Örnek senaryo

E-destek’te paylaşılacak örnek klasöründe başlangıç dosyası, 24 komutluk dosya ve beklenen sonuçlar bulunmaktadır. Üç cihaz vardır: T1, T2 ve T3. M1’in başlangıç stoğu 2’dir. QR metinleri `EKP-E1-18`, `EKP-E2-19` ve `EKP-E3-20`’dir. Uygulamanız bu senaryoyu birebir geçmelidir.

No Komut Sonuç Gerekçe 1 T3’ün ağı `YOK` olur TAMAM T3 çevrimdışı çalışmaya başlar. 2 T3: E2 u3’e ödünç TAMAM `T3-1`, saat 1 T3’ün yerel görünümünde E2 boştadır. 3 T1: E1 u1’e ödünç TAMAM `T1-1`, saat 1

4 T1: `EKP-E2-91` ile `RED` `QR_GECERSIZ` E2’nin kontrol hanesi 19’dur. İşlem kaydedilmez, ödünç saat artmaz.

5 T1: E2 u2’ye ödünç TAMAM `T1-2`, saat 2 T1, T3’ün işlemini bilmez. 6 T1 senkron gönderilen 2, alınan 0,

saat 2, kalan 0, ikisi `KABUL`

7 T3 senkron `RED` `BAGLANTI_YOK` Birinci ağ hatası. Sonraki deneme 0 + 5 = 5.

|  |  |  | saniyededir. |
| ---: | --- | --- | --- |
| 8 | Zaman 3 sn | TAMAM |  |
| 9 | T3 senkron | `RED` `ERKEN_DENEME` | 3 _\<_ 5. Hata sayısı değişmez. |
| 10 | T2: M1’den 2 tüket | TAMAM `T2-1`, saat 1 |  |
| 11 | T2: E1 u2’ye ödünç | TAMAM `T2-2`, saat 2 | T2 henüz senkron yapmamıştır. Yerel |
|  |  |  | görünümünde E1 boştadır. |
| 12 | T2: M2’ye 3 ekle | TAMAM `T2-3`, saat 3 |  |
| 13 | T2’nin ağı `MOBIL` olur | TAMAM |  |
| 14 | T2 senkron, yanıt kaybı | `RED` `YANIT_KAYBI` | Mobil veride ilk iki işlem gönderilir ve sunucu |
|  |  |  | ikisini kayda ekler. T1-1 ile T2-2’nin ekipmanı |
|  |  |  | aynıdır, saati küçük olan T1-1 önce gelir. T2’nin |
|  |  |  | sonraki denemesi 3 + 5 = 8. saniyededir. |
| 15 | Zaman 10 sn | TAMAM |  |
| 16 | T2 senkron | gönderilen 0, tekrar 2, | İki işlem zaten kayıttadır. T2-3 mobil veri sınırı |
|  |  | alınan 2, saat 3, kalan 1, | nedeniyle beklemede kalır. |
|  |  | T2-1 `KABUL`, T2-2 `RED` |  |
|  |  | `ZATEN_ODUNCTE` |  |
| 17 | T2’nin pili 15 olur | TAMAM |  |
| 18 | T2 senkron | `RED` `PIL_DUSUK` | Pil eşiği 20’dir. Ağ hatası sayılmaz. |
| 19 | T1: M1’den 1 tüket, | `RED` `UYGULAMA_KAPANDI` | İşlem kontrollerden geçer ama yazılmadan |
|  | yazım sırasında |  | uygulama kapanır. T1 kapalıdır. |
|  | kapanma |  |  |
| 20 | T1 açılır | TAMAM | Bekleyen işlemler, bilinen kayıt ve saat |
|  |  |  | korunmuştur. |
| 21 | T1: M1’den 1 tüket | TAMAM `T1-3`, saat 3 | Yarım kalan işlem saati ve sayacı artırmamıştır. |
| 22 | T3’ün ağı `WIFI` olur | TAMAM |  |
| 23 | T3 senkron | gönderilen 1, alınan 4, | 10 _≥_ 5. T3-1’in saati 1’dir ve T1-2’den önce |
|  |  | saat 2, kalan 0, T3-1 | sıraya girer. E2 u3’e geçer, daha önce kabul |
|  |  | `KABUL`, değişen: T1-2 `RED` | edilen T1-2 geri alınır. |
|  |  | `ZATEN_ODUNCTE` |  |
| 24 | Sunucu sorgusu | E1 u1’de, E2 u3’te, M1 0, | T1-3 ve T2-3 henüz sunucuya ulaşmamıştır. |

M2 10, 5 işlem

# 7 Mobil uygulama

#### Modül ile arayüzün ilişkisi

Senkronizasyon modülü K1–K11 kurallarını içeren, arayüzden bağımsız koddur. Aynı modül üç yerde kullanılmaktadır.

1. **Komut** **satırından.** `calistir` betiği dosyaları modüle verir. Sunucu ve tüm cihazlar modülün içinde birer nesne olarak çalışır, modül sonuç dosyasını yazar. Gizli testler bu yolla çalıştırılacaktır.
2. **Sunucuda.** Sunucu, modülle aynı dilde yazılmış küçük bir HTTP programıdır. İki uç noktası bulunmalıdır: başlangıç verisini veren uç nokta ve senkronizasyon uç noktası. İkisi de yalnızca modülü çağırmalıdır. Sunucunun kaydını bellekte tutması yeterlidir, kullanıcı girişi veya yönetim ekranı beklenmemektedir.
3. **Mobil** **uygulamada.** Uygulama tek bir cihazı temsil eder. Başlangıç dosyasını sunucu okur.

Uygulama ilk açılışta başlangıç verisini sunucudan alır ve cihazlardan biri seçilir, bu yüzden ilk açılışta bağlantı gerekir. Yerel doğrulama, yerel görünüm ve yeniden deneme kararları modül çağrılarak verilir. Uygulama komut dosyası okumaz ve sonuç dosyası yazmaz.

Mobil uygulamada ağ türü ve pil düzeyi işletim sisteminden okunmalı, bekleme süreleri gerçek zamana göre hesaplanmalıdır. Uygulamada yapılan işlemlerin ve senkronizasyonların sonuçları, aynı adımlar komut dosyasıyla verildiğinde modülün ürettiği sonuçlarla aynı olmalıdır. Cihaz gerçek bir tablet veya telefon ya da emülatör olabilir.

**Arayüzden** **beklenenler**

Aşağıdaki maddeler arayüzün _ne_ _yapabilmesi_ gerektiğini tanımlamaktadır. Ekran düzeni, renkler, yazı tipleri ve etkileşim biçimi size bırakılmıştır. Tasarım kararlarınızı raporun tasarım kararları bölümünde gerekçelendirmelisiniz.

1. **İşlem** **ekranı.** Ödünç verme ve iadede ekipman, tabletin kamerasıyla QR kodu okunarak seçilme- lidir. Emülatörde deneme için QR metni elle de girilebilmelidir. Demo için QR kodlarını K9’daki biçimde siz üretmelisiniz ve ekranda veya kâğıtta göstermelisiniz. Kontrol hanesi hatalı bir kod da hazırlanmalıdır. Tüketim ve stok eklemede kullanıcı ve malzeme listeden seçilmelidir. Yerel red olursa hata kodu ve Türkçe açıklaması gösterilmelidir.
2. **Kalıcılık.** Uygulama kapatıldığında veya işletim sistemi onu sonlandırdığında bekleyen işlemler, bilinen kayıt ve saat kaybolmamalıdır. Veriler yerel bir veri tabanında (örneğin SQLite) tutulmalıdır.
3. **Durum** **satırı.** Ağ türü, pil düzeyi ve bekleyen işlem sayısı her ekranda görünmelidir. Bağlantı yokken tüm işlemler yapılabilmelidir.
4. **Senkronizasyon.** Senkronizasyon bir düğmeyle başlatılabilmeli, bağlantı geri geldiğinde de kendi- liğinden denenmelidir. Sonuçta gönderilen, alınan ve beklemede kalan işlem sayıları gösterilmelidir. Geri alınan işlemler ayrı bir uyarıyla, hangi işlemin hangi kodla reddedildiği yazılarak gösterilmelidir.
5. **Deneme** **paneli.** Demoda kullanılmak üzere ağ türünü ve pil düzeyini elle değiştiren, yanıt kaybını ve yazım sırasında kapanmayı tetikleyen bir panel bulunmalıdır. Panelde girilen değer, işletim sisteminden okunan değerin yerine kullanılır. Yanıt kaybında uygulama isteği sunucuya gönderir, gelen yanıtı ise işlemeden atar. Yazım sırasında kapanmada uygulama, işlemi veri tabanına yazmayı bitirmeden kendi sürecini sonlandırır. Yeniden açıldığında işlemin kaydedilmediği görülmelidir.

Arayüzde iş kuralı bulunmamalıdır. Başlangıç dosyasında bir değer değiştiğinde uygulama kod değişikliği olmadan yeni değere göre davranmalıdır. Demoda bir değer değiştirilerek denetlenecektir.

**Arayüzün** **değerlendirilmesi**

Arayüz tasarımı projenin ayırt edici kısmıdır ve belirli bir görünüm beklenmemektedir. Demoda arayüz ayrıca şu ölçütlerle değerlendirilecektir:

1. **İşlem** **kolaylığı.** Sık yapılan işlemler, özellikle QR ile ödünç verme ve iade alma, az dokunuşla yapılabilmelidir.
2. **Bilginin** **bir** **arada** **görünmesi.** Bir işlem için gereken bilgi küçük ekranda aynı anda görülebil- melidir. Gereksiz ekran geçişi ve kaydırma bulunmamalıdır.
3. **Kullanıcıyı** **yormama.** Değerler yazılmak yerine seçilebilmeli, varsayılan değerler anlamlı olmalıdır. Gereksiz onay pencereleri bulunmamalıdır.
4. **Geri** **bildirim.** Her işlemin sonucu hemen ve işlemin yapıldığı ekranda görünmelidir. Çevrimdışı kaydedilen işlem ile sunucuda kabul edilen işlem birbirinden ayırt edilebilmelidir.
5. **Görsel** **kalite** **ve** **özen.** Hiyerarşi, hizalama, yazı tipi, renk uyumu ve tutarlılık dikkate alınacaktır. Uygulama telefon ve tablet ekran boyutlarında okunabilir olmalıdır.

# 8 Teslim ve değerlendirme

Teslim e-destek üzerinden, belirtilen tarihe kadar yapılacaktır. Geç teslim kabul edilmeyecektir. Teslim edilecekler:

- Modülün, sunucunun ve mobil uygulamanın kaynak kodu, `calistir.sh` ve `calistir.bat` betikleri, çalıştırma için gereken adımların açıklaması.
- Kendi test senaryolarınız: başlangıç ve komut dosyaları ile beklenen sonuçları.
- Rapor: IEEE formatında 4 sayfa olmalıdır. Özet, giriş, yöntem (mimari, yerel veri tabanı şeması ve atomik yazım, senkronizasyon ve yeniden deneme akışı, yaşam döngüsü olaylarının ele alınışı, akış diyagramı veya sözde kod), deney sonuçları (kendi senaryolarınızda geri alınan işlemler ve yeniden denemeler), tasarım kararları, sonuç ve kaynakça bölümlerinden oluşmalıdır.

Demo yüz yüze yapılacaktır. Gizli testler demo sırasında sizin bilgisayarınızda, demoda verilecek bir denetim betiğiyle çalıştırılacaktır. Betik için bilgisayarınızda Python 3.8 veya üzeri kurulu olmalıdır. Mobil uygulama bir cihazda veya emülatörde, sunucuyla birlikte gösterilecektir. Kodunuzun herhangi bir satırını açıklamanız istenebilir.

**Demo** **haftasında** **tüm** **öğrenciler** **yüz** **yüze,** **bireysel** **bir** **proje** **sınavına** **girecektir.** Sınav soruları bu dokümandaki kurallardan hazırlanacaktır. Sınavda kuralların sayısal değerlerini içeren bir bilgi sayfası verilecektir. Sorular kuralların birlikte nasıl çalıştığını ölçecektir. Değerlendirme demo, rapor ve proje sınavı birlikte dikkate alınarak yapılacaktır.

# 9 İletişim

Proje ile ilgili sorular e-destek forumu üzerinden araştırma görevlilerine sorulabilir: Arş. Gör. Kübra Erat, Arş. Gör. Neslihan Bengisu Çolak. Proje tanıtım toplantısı 02/12/2026 (Çarşamba günü) tarihinde saat 12.00’de Büyük Amfi’de yapılacaktır. Grup bilgileri 04/12/2026 tarihine kadar e- destek’teki bağlantıdan girilmelidir, sonrasında gruplarda değişiklik yapılmayacaktır.
