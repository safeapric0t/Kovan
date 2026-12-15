# Kovan 0.11.0 · Windows x64 beta

## Yenilikler

İlk kurulum ve sağlayıcı kontrolü, Türkçe / İngilizce arayüz, ekip şablonları, yönlendirmeli ajan sohbeti, organizasyon ekranı, kota yedeği ve tüketim özeti eklendi. Bağımsız Git görevleri paralel çalışır. Metin yamaları kullanıcı onayıyla ana klasöre uygulanır.

## İmzalı güncellemeler

Kurulum ekranına GitHub yayın deposunu owner/repo biçiminde girin. Otomatik güncellemeler isteğe bağlıdır. Açılışta ve altı saatte bir son GitHub Release kontrol edilir. Uygulama, release.pub ile doğrulanmış daha yeni bir sürümü kullanıcı veri dizininde ayrı klasöre kurar. Geçiş için yeniden başlatın. Eski taşınabilir klasör ve kısayollar kendiliğinden değişmez. Windows Authenticode imzası ayrı bir işlemdir.

Yayıncı, temiz bir çalışma dizininde paketi oluşturarak aşağıdaki komutları çalıştırabilir. İmzalama anahtarı yalnızca yayıncı makinesinde kullanıcı profilinin .kovan-release/signing.pem dosyasında saklanır. Özel anahtarı yayımlamayın, çevrimdışı yedekleyin. Bağımsız dağıtım yapanlar kendi kopyalarında release.pub dosyasını ayrı bir adla saklayıp node updates.cjs init ile kendi anahtar çiftini üretmelidir. İlk sürümden sonraki paketlerde aynı anahtarı koruyun.

```powershell
npm ci
npm test
npm run pack
node smoke.cjs release/Kovan-0.11.0/Kovan.exe
tar.exe -a -cf release/Kovan-0.11.0-win-x64.zip -C release Kovan-0.11.0
node updates.cjs
```

GitHub Release içine aynı sürümün Windows ZIP dosyasını ve kovan-update.json dosyasını ekleyin. Sürüm numarasını package.json ile eşleştirin. GitHub deposu bu pakette önceden tanımlı değildir.

## 0.11.0 doğrulaması

18 test geçti. Yerel imzalı örneğin kurulumu, yanlış imza, farklı SHA-256, geçersiz depo ve eski sürüm kontrol edildi. Windows paketinde dil, ekip şablonu, grafik ekranı, ajanlar arası sohbet, tüketim kaydı, kota hatasında yedek ajan, ayrı dallarda iki paralel iş, temiz olmayan hedef ve eski yama reddi, seçili yamayı uygulama sınandı. CLI cevapları test sağlayıcısından geldi. Git işlemleri geçici depoda gerçekten çalıştırıldı. Genel GitHub indirmesi, yeni sürüme gerçek geçiş ve sağlayıcıların ücretli çağrıları bu sürümde denenmedi.

## 0.10.1 temel kontrolleri

Bu sürüm geliştirici geri bildirimi toplamaya yöneliktir. Paket imzasızdır. Uygulama CLI araçlarını veya abonelikleri içermez.

## Neler değişti?

- Terminal kartları aracın bilgisayarda bulunduğunu gösterir. Hesap erişimi ilk görevde belli olur.
- Google doğrulama hatası anlaşılır bir açıklamayla gösterilir. Tanınan doğrulama bağlantıları hata geçmişinden çıkarılır.
- Durmuş bir çalışan adımı farklı bir ajana atanabilir. İşin tamamı yeniden planlanmaz. Mevcut dosya değişikliklerini inceleyin.
- Claude Web üzerinden gelen BLOCKED yanıtları görevi tamamlamaz.
- Okunamayan JSON dosyası korunur ve uygulama varsayılan ekiple açılır.

## Yerel test sonuçları

| Kontrol | Sonuç |
| --- | --- |
| 12 birim testi | Geçti |
| Paketli uygulamada dört PTY oturumu, plan onayı, model ve rol ayarları | Yerel test sağlayıcısıyla geçti |
| Claude Web metin aktarımı, istek ve yanıtın gönderene dönüşü | Örnek metinlerle geçti |
| Doğrulama hatası, farklı ajanla yeniden deneme, durdurma, iptal | Yerel test sağlayıcısıyla geçti |
| Git worktree içinde son commit ve ana klasördeki yerel değişikliğin korunması | Geçti |
| Uygulamayı kapatıp açınca bekleyen web görevinin geri yüklenmesi | Geçti |
| Gerçek Codex → Antigravity denemesi (0.10.0) | Codex planı döndü. Google hesap doğrulaması istediği için ikinci adım tamamlanmadı. |
| Claude Code, gerçek Claude Web sohbeti ve temiz Windows cihazı | Henüz sınanmadı |

## Sürüm kontrolü

Temiz bir Windows x64 makinede Node.js 24 ve Git ile npm ci, npm test ve npm run pack çalıştırın. Ardından aşağıdaki komutları kullanın.

```powershell
node smoke.cjs release/Kovan-0.11.0/Kovan.exe
```

Gerçek hesap denemesi isteğe bağlıdır. Aşağıdaki komut geçici boş klasörde Codex ve AGY hesaplarının kotasını kullanır. CI içinde otomatik çalışmaz.

```powershell
node live-check.cjs --use-quota release/Kovan-0.11.0/Kovan.exe
```

## Kararlı sürüm öncesi

1. Doğrulanmış hesaplarla üç CLI için izin, hata, kota ve başarılı görev senaryolarını tamamlayın. Plan onayı ve dosya değişikliklerini tek kullanımlık bir projede sınayın.
2. Temiz Windows kurulumunda eksik CLI, ilk giriş, güncelleme ve önceki kayıtların taşınmasını test edin. GitHub Actions sonucunu kaydedin.
3. Proje bazında geçmişi silme ve dışa aktarma, ajan komutlarından önce değişiklik inceleme ve kullanıcıya görünen kota bildirimlerini değerlendirin. Terminal çıktısı ile görev raporları hassas veri içerebilir.
4. Dağıtım imzasını ve sürüm doğrulamasını planlayın. Hata raporlarına hesap, doğrulama bağlantısı veya ham çalışma alanı kaydı eklemeyin.

