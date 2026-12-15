# Kovan

**Codex, Claude Code ve Antigravity CLI aynı Windows penceresinde.**

[Windows x64 beta sürümünü indir](https://github.com/safeapric0t/Kovan/releases/download/v0.11.0/Kovan-0.11.0-win-x64.zip) · [Kullanım kılavuzu](docs/guide.tr.md) · [English](README.md) · [MIT lisansı](LICENSE)

[![Kovan tanıtımından kısa bir bölüm. Türkçe videoyu indirmek için tıklayın.](docs/media/Kovan-TR.webp)](https://github.com/safeapric0t/Kovan/releases/download/v0.11.0/Kovan-TR.mp4)

**28 saniyede Kovan** · [Türkçe MP4](https://github.com/safeapric0t/Kovan/releases/download/v0.11.0/Kovan-TR.mp4) · [English MP4](https://github.com/safeapric0t/Kovan/releases/download/v0.11.0/Kovan-EN.mp4) · [Türkçe altyazı](docs/media/Kovan-TR.srt) · [English subtitles](docs/media/Kovan-EN.srt)

*Videoda örnek terminal çıktıları kullanıldı. Yapay zekâ seslendirmesi ElevenLabs ile oluşturuldu. [Ana ekranı görüntüle](docs/kovan.png).*

## İlk görevini çalıştır

1. ZIP dosyasını tamamen çıkar ve **Kovan.exe** dosyasını aç. Windows çalıştırılabilir dosyasının Authenticode imzası yoktur.
2. Kullanacağın CLI araçlarını ayrı kur ve hesaplarına giriş yap. **İlk kurulum → Hesapları kontrol et** ile oturumları denetle.
3. **Ekip ayarları** ekranında ajanlara rol, CLI ve model ata. Tek bir sağlayıcıyı tüm ekipte kullanabilirsin.
4. Güvendiğin bir proje aç. İlk deneme için tek bir ajan seçip “README dosyasını üç maddede özetle, dosya değiştirme” yaz.
5. Kod değişikliği için Git deposunda **Ayrı dal** seç. **Değişiklikler** ekranından yamayı incele.

## Hangi ekranı kullanmalıyım?

| Amaç | Ekran |
| --- | --- |
| CLI araçlarını yan yana kullanmak | Terminaller |
| Kimin hangi işle uğraştığını görmek | Organizasyon |
| Bir ajanın diğerine danışmasını sağlamak | Sohbet |
| Yöneticinin hazırladığı sıralı planı düzenlemek | Görevler |
| 2–6 ajanın bağımsız işlerini farklı Git klasörlerinde yürütmek | Paralel işler |
| Bildirilen token ve maliyeti görmek | Kullanım |

CLI araçları proje dosyalarını okuyabilir, komut çalıştırabilir ve hesap kotanı kullanabilir. Git çalışma klasörleri güvenlik sınırı oluşturmaz. Claude Web seçeneği elle metin aktarımıyla çalışır.

## Geliştirme

Windows x64, Git ve Node.js 24 ile proje kökünde şu komutları çalıştır.

```powershell
npm ci
npm test
npm start
```

Masaüstü akışını yerel test sağlayıcılarıyla sınamak için `npm run smoke`, taşınabilir paket için `npm run pack` kullan.

[Bilinen sınırlar ve test kapsamı](RELEASE.md) · [Hata bildir](https://github.com/safeapric0t/Kovan/issues/new)

Kovan bağımsız bir açık kaynak projesidir. Sağlayıcıların hesap koşulları ve lisansları ayrı geçerlidir.
