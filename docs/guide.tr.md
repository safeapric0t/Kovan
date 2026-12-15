# Kovan kullanım kılavuzu

[Ana sayfa](../README.tr.md) · [English guide](guide.md) · [Windows paketini indir](https://github.com/safeapric0t/Kovan/releases/tag/v0.11.0)

[0.11.0 sürüm notları ve test kapsamı](../RELEASE.md)

Claude Code, Antigravity CLI ve Codex için Türkçe ve İngilizce masaüstü çalışma alanı. Windows x64 ön sürümü, MIT lisansı.

![Kovan ana ekranı](kovan.png)

## 0.11.0 ile ilk kullanım

**İlk kurulum** üzerinden dil seçin ve hesapları kontrol edin. Oturum algılanması ücretli modele erişim garantisi vermez. **Ekip ayarları** içinde Yazılım, Araştırma veya Pazarlama şablonunu seçin. Model alanlarını gözden geçirin. Kullanım kotası bittiğinde başka bir sağlayıcıya aktarım istiyorsanız ilgili ajan için yedek seçip kaydedin. Bu seçenek kapalı başlar. İlk denemenin kısmi değişiklikleri korunur.

![Organizasyon](team.png)

- **Organizasyon** ekranında ajan kutusuna tıklayarak terminale geçin. Aktif bağlantılar hareketli gösterilir.
- **Sohbet** seçilen CLI’a son 12 sohbet mesajını iletir. Her birinden en fazla 1800 karakter alınır. Farklı CLI ajanlarına eşzamanlı yazılabilir. İzin kutusu işaretlenirse ajan bir soruyu diğer ajana iletebilir. Bir kullanıcı mesajından en fazla iki ek çağrı başlatılır. Aynı anda meşgul olan ajan için otomatik sıra tutulmaz. Manuel terminaller bağımsızdır. Claude Web için Görevler ekranını kullanın.
- **Paralel işler** için Git deposunun kök klasörünü seçin. 2–6 farklı CLI ajanına bağımsız görevler yazın. Her biri son commit'ten ayrı bir worktree alır. Görevler ve hafıza seçili sağlayıcılara gider. Yöneticili planlar sıralı yürür. Paralel çalışma kullanıcı seçimiyle başlar.
- **Değişiklikler** altında dal seçerek Git farklarını inceleyin. Onay yalnızca önizleme değişmediyse, proje klasörü temizse ve başlangıç commit'i aynıysa metin yamasını uygular. Commit oluşturulmaz. Bir sonraki yamadan önce ana klasör yeniden temiz olmalıdır. İkili dosyaları, çok büyük değişiklikleri ve çakışmaları elle inceleyin. Ana klasörde çalışan araçlar değişiklikleri doğrudan diske yazar.
- **Kullanım** son 1000 kayıt için araçların bildirdiği tüketimi özetler. Kullanılabilir olduğunda AGY kota değerleri hesap kontrolüyle gelir. Eksik tutarlar gerçek faturanın yerini tutmaz. Son 200 sohbet kaydı, paralel görev sonuçları ve kullanım kayıtları proje verileriyle yerel olarak tutulur. Kurulum ekranında bu verileri JSON olarak dışa aktarabilir veya proje kaydını silebilirsiniz. Projenin dosyaları ve Git dalları silinmez.

## Başlangıç

Windows paketini tamamen çıkarıp Kovan.exe dosyasını çalıştırın. EXE dosyasının yanındaki klasörleri koruyun. Windows uygulamasında Authenticode imzası yoktur. Güncelleme arşivinin imzası ayrıca doğrulanır. CLI araçları pakete dahil değildir. Kullandığınız araçları kurup kendi hesaplarınızla oturum açın. Kovan, PATH içindeki claude.exe, agy.exe, codex.exe ve desteklenen npm kurulumlarını arar. npm üzerinden gelen JS başlatıcıları için node.exe gerekir.

1. **Ekip ayarları** ekranında bulunan CLI yollarını kontrol edin. İsterseniz tüm rolleri tek sağlayıcıya atayın. İlk satır yönetici rolüdür. En az iki ajan gerekir. Sabit üst sınır yoktur. Çok sayıda terminal açmak bellek tüketimini artırır.
2. **Proje aç** ile güvendiğiniz klasörü seçin.
3. **Tümünü aç** her ajan için ayrı bir etkileşimli terminal başlatır. Terminale tıklayıp yazın. Başlıktaki oklarla büyütün, Esc ile geri dönün. Bu oturumlar normal CLI oturumlarıdır. Rol talimatları ve hafıza yalnızca otomatik görevlerde eklenir.
4. Otomatik çalışma için terminalleri kapatın. **Tüm ekip** seçiliyken hedefinizi yazıp Ctrl + Enter kullanın. Yönetici en fazla on adım önerir. **Görevler** içinde ajan ve talimatları değiştirip onaylayın. Tek ajan seçimi doğrudan çalışır.
5. Otomatik adımlar aynı çalışma klasöründe sırayla yürür. Her adım daha önceki çalışanların son 4000 karakterlik raporlarını alır. **Her adımı onayla** seçeneği her devirde durur. Hata veya zaman aşımı sonrası adımı tekrar çalıştırmadan önce oluşan dosyaları kontrol edin.
6. **Ayrı dal** için Git ve en az bir commit gerekir. Proje klasörünün yanında son HEAD üzerinden yeni worktree oluşturulur. Kaydedilmemiş değişiklikler taşınmaz. Görevler ekranından klasöre ulaşın. İnceleme, birleştirme ve worktree temizliği kullanıcı denetimindedir.

## Örnek görev

İlk denemede bir Git deposu açın. **Tüm ekip** ve **Ayrı dal** seçeneklerini işaretleyip aşağıdaki hedefi yazın.

> Raporlar için CSV dışa aktarma işlevi ekle. Virgül, çift tırnak ve boş alanlar için test yaz. Son değişiklikleri başka bir ajan incelesin.

**Plan oluştur** düğmesine basın. Görevler ekranında ajanları ve talimatları kontrol edin. **Onayla ve çalıştır** ile adımları başlatın. Bu akış sıralıdır. İşlerin eşzamanlı ilerlemesi gerekiyorsa **Paralel işler** ekranında bir ajana CSV işlevini, diğerine örnek CSV dosyalarını hazırlatın. İki ajan aynı başlangıç commit’ini görür.

**Değişiklikler** ekranından doğru dalı seçin. Eklenen satırlar yeşil, silinenler kırmızıdır. **Onayla ve uygula** uygun metin yamasını ana klasöre uygular. Uygulama commit oluşturmaz. Ana dalın başlangıç commit’i değişmişse diğer dalları elle inceleyip birleştirin.

## Sorun giderme

| Belirti | Yapılacak işlem |
| --- | --- |
| CLI bulunamadı | Yeni PowerShell penceresinde ilgili araç için `codex --version`, `claude --version` veya `agy --help` çalıştırın. PATH değiştiyse Kovan’ı yeniden başlatın. |
| Oturum açıldı ama görev başlamıyor | Hesap doğrulaması, model erişimi ve kotayı kontrol edin. AGY Google doğrulaması isterse Antigravity üzerinden tamamlayın. |
| Görev durdu | Kısmi değişiklikleri kontrol edin. Görevler üzerinden adımı yeniden deneyin veya başka ajana atayın. |
| Maliyet görünmüyor | CLI maliyet verisi sağlamamış olabilir. Çizgi ücretsiz kullanım anlamına gelmez. |
| Güncelleme bulunamıyor | Depo alanına `safeapric0t/Kovan` girin. GitHub’ın son kararlı sürüm akışı beta yayınları içermeyebilir. |

## Rol ve model seçimi

Ekip ayarlarında rolü serbest yazın veya 11 örnekten birini seçin. Şablon seçimi o ajanın rolünü ve talimatını değiştirir. İlk ajan plan yapar. Yeni kurulumda Codex ve Antigravity atanır. Önceki ayarlar otomatik değiştirilmez.

Model alanına tıklayıp önerilerden bir kimlik seçin veya kendiniz girin. Codex önerileri yerel model önbelleğinden gelir. Antigravity için **AGY modellerini getir** düğmesi agy models komutunu çalıştırır. Claude Code önerileri model takma adlarıdır. Kovan seçili kimliği hem manuel hem otomatik başlatmada --model ile verir. Boş alan CLI varsayılanıdır. Sağlayıcıların erişim, kota ve model eşleştirmesi değişebilir. Mevcut görev oluşturulduğu andaki ayarları saklar.

## Ekip akışı ve Claude Web

Otomatik bir görevde her ajan ekibin kimliklerini, rollerini, araçlarını, model tercihlerini, kalan planı ve önceki raporları alır. Son satırı örneğin **KOVAN_TO a2 Bu rapordaki tarihleri kontrol eder misin?** olan bir yanıt, istek oluşturur. Kullanıcı kabul ederse alıcıya ve ardından gönderene iki adım eklenir. Çalıştırmadan önce plan yine onaya gelir. Bir görevde dört ek istek kabul edilebilir. Ekip akışı son görevi gösterir. Manuel terminal oturumları bağımsızdır.

Claude Web seçimi tarayıcı üzerinden elle metin alışverişi içindir. Görevler ekranında hazırlanan metni inceleyip kopyalayın, Claude sohbetinde gönderin, yanıtı Kovan'a yapıştırın. Claude Web dosyalara doğrudan erişemez. Yanıt önceki raporlar gibi sonraki adımlara aktarılabilir. Hassas bilgileri paylaşmayın. Web yanıtı göreve kaydedilir.

## Veri ve izinler

Otomatik akış hedefinizi, proje hafızasını ve önceki raporları seçtiğiniz CLI sağlayıcılarına iletir. CLI araçları kendi izinleriyle dosya okuyabilir, değiştirebilir ve komut çalıştırabilir. Git dalı bir güvenlik sınırı sağlamaz. Rol açıklamaları talimattır. API, kota ve ücretler sağlayıcınıza bağlıdır. Kovan bunları sınırlamaz. Gösterilen maliyet ve tokenlar aracın döndürdüğü kadardır.

Son 40 görev, yanıtlar, klasör yolları ve notlar Electron kullanıcı veri dizininde workspace.json dosyasında şifresiz saklanır. Windows üzerinde genellikle %APPDATA%/kovan altındadır. Sıfırlamak için uygulama kapalıyken bu dosyayı yedekleyip kaldırın. Terminal geçmişini Kovan ayrıca diske yazmaz. CLI araçlarının kendi geçmiş ayarları geçerlidir. Günlükleri, görevleri ve ekran görüntülerini paylaşmadan önce kişisel verileri ayıklayın.

## Geliştirme

Windows x64 ve Node.js 24 ile sınandı. Temiz bir klasörde çalışın.

```powershell
npm ci
npm test
npm start
npm run smoke
npm run pack
```

Paket release/Kovan-0.11.0 altına çıkar. npm run smoke Windows üzerinde geçici bir Codex taklidiyle dört terminal, plan onayı, model ataması, Claude Web yanıt aktarımı ve ajanlar arası istek akışını sınar. Gerçek sağlayıcı görevlerini sınamaz. Diğer işletim sistemleri için paket sağlanmaz.

- main.cjs süreçleri, zaman aşımını, Git çalışma klasörlerini ve proje kayıtlarını yönetir.
- engine.cjs CLI başlatıcılarını, olay ayrıştırmayı, plan doğrulamayı ve bağlamı içerir.
- preload.cjs Electron köprüsüdür. ui.jsx ve style.css arayüzü oluşturur.

## Bilinen sınırlar

Etkileşimli durumlar terminaldeki son İngilizce ifadelerden tahmin edilir. Otomatik akış CLI olaylarını kullanır. Durumlar modelin gizli düşüncelerini göstermez. Başarılı çıkış ve bir yanıt alınması kodun doğru çalıştığını garanti etmez. İnteraktif izin gereken işlemler otomatik modda başarısız olabilir. Yeniden deneme aynı adımı baştan çalıştırır. Otomatik dağıtım ve birleştirme yerine paralel görevleri siz belirleyip yamaları ayrı ayrı onaylarsınız.

CLI arayüzleri zamanla değişebilir. [Antigravity olay biçimi](https://antigravity.google/docs/cli/headless/) için sağlayıcının belgesine bakın. Hata bildirirken işletim sistemi, CLI sürümü, tekrar adımları ve hassas verileri çıkarılmış çıktıyı ekleyin.

## Lisans

MIT. CLI ürünlerinin lisansları ve kullanım koşulları ayrıdır. Kovan bağımsız bir projedir.




