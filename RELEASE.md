# Kovan 0.10.1 · Windows x64 beta adayı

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
node smoke.cjs release/Kovan-0.10.1/Kovan.exe
```

Gerçek hesap denemesi isteğe bağlıdır. Aşağıdaki komut geçici boş klasörde Codex ve AGY hesaplarının kotasını kullanır. CI içinde otomatik çalışmaz.

```powershell
node live-check.cjs --use-quota release/Kovan-0.10.1/Kovan.exe
```

## Kararlı sürüm öncesi

1. Doğrulanmış hesaplarla üç CLI için izin, hata, kota ve başarılı görev senaryolarını tamamlayın. Plan onayı ve dosya değişikliklerini tek kullanımlık bir projede sınayın.
2. Temiz Windows kurulumunda eksik CLI, ilk giriş, güncelleme ve önceki kayıtların taşınmasını test edin. GitHub Actions sonucunu kaydedin.
3. Proje bazında geçmişi silme ve dışa aktarma, ajan komutlarından önce değişiklik inceleme ve kullanıcıya görünen kota bildirimlerini değerlendirin. Terminal çıktısı ile görev raporları hassas veri içerebilir.
4. Dağıtım imzasını ve sürüm doğrulamasını planlayın. Hata raporlarına hesap, doğrulama bağlantısı veya ham çalışma alanı kaydı eklemeyin.

