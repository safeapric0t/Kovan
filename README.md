# Kovan

Claude Code, Antigravity CLI ve Codex için Türkçe masaüstü çalışma alanı. Windows x64 ön sürümü, MIT lisansı.

![Kovan ana ekranı](docs/kovan.png)

## Başlangıç

Windows paketini tamamen çıkarıp Kovan.exe dosyasını çalıştırın. EXE dosyasının yanındaki klasörleri koruyun. Paket imzasızdır. CLI araçları pakete dahil değildir. Kullandığınız araçları kurup kendi hesaplarınızla oturum açın. Kovan, PATH içindeki claude.exe, agy.exe, codex.exe ve desteklenen npm kurulumlarını arar. npm üzerinden gelen JS başlatıcıları için node.exe gerekir.

1. **Ekip ayarları** ekranında bulunan CLI yollarını kontrol edin. İsterseniz tüm rolleri tek sağlayıcıya atayın. İlk satır yönetici rolüdür. 2–8 ajan desteklenir.
2. **Proje aç** ile güvendiğiniz klasörü seçin.
3. **Tümünü aç** her ajan için ayrı bir etkileşimli terminal başlatır. Terminale tıklayıp yazın. Başlıktaki oklarla büyütün, Esc ile geri dönün. Bu oturumlar normal CLI oturumlarıdır. Rol talimatları ve hafıza yalnızca otomatik görevlerde eklenir.
4. Otomatik çalışma için terminalleri kapatın. **Tüm ekip** seçiliyken hedefinizi yazıp Ctrl + Enter kullanın. Yönetici en fazla on adım önerir. **Görevler** içinde ajan ve talimatları değiştirip onaylayın. Tek ajan seçimi doğrudan çalışır.
5. Otomatik adımlar aynı çalışma klasöründe sırayla yürür. Her adım daha önceki çalışanların son 4000 karakterlik raporlarını alır. **Her adımı onayla** seçeneği her devirde durur. Hata veya zaman aşımı sonrası adımı tekrar çalıştırmadan önce oluşan dosyaları kontrol edin.
6. **Ayrı dal** için Git ve en az bir commit gerekir. Proje klasörünün yanında son HEAD üzerinden yeni worktree oluşturulur. Kaydedilmemiş değişiklikler taşınmaz. Görevler ekranından klasöre ulaşın. İnceleme, birleştirme ve worktree temizliği kullanıcı denetimindedir.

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

Paket release/Kovan altına çıkar. npm run smoke Windows üzerinde geçici bir Codex taklidiyle dört terminal ve plan onay akışını sınar. Gerçek sağlayıcı görevlerini sınamaz. Diğer işletim sistemleri için paket sağlanmaz.

- main.cjs süreçleri, zaman aşımını, Git çalışma klasörlerini ve proje kayıtlarını yönetir.
- engine.cjs CLI başlatıcılarını, olay ayrıştırmayı, plan doğrulamayı ve bağlamı içerir.
- preload.cjs Electron köprüsüdür. ui.jsx ve style.css arayüzü oluşturur.

## Bilinen sınırlar

Etkileşimli durumlar terminaldeki son İngilizce ifadelerden tahmin edilir. Otomatik akış CLI olaylarını kullanır. Durumlar modelin gizli düşüncelerini göstermez. Başarılı çıkış ve bir yanıt alınması kodun doğru çalıştığını garanti etmez. İnteraktif izin gereken işlemler otomatik modda başarısız olabilir. Yeniden deneme aynı adımı baştan çalıştırır. Sürüm otomatik paralel dağıtım, genel görev kuyruğu veya otomatik birleştirme içermez.

CLI arayüzleri zamanla değişebilir. [Antigravity olay biçimi](https://antigravity.google/docs/cli/headless/) için sağlayıcının belgesine bakın. Hata bildirirken işletim sistemi, CLI sürümü, tekrar adımları ve hassas verileri çıkarılmış çıktıyı ekleyin.

## Lisans

MIT. CLI ürünlerinin lisansları ve kullanım koşulları ayrıdır. Kovan bağımsız bir projedir.
