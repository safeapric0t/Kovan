let lang = "tr";
export function language(value) {
  lang = value;
  if (document.documentElement.lang !== lang)
    document.documentElement.lang = lang;
}
const strings = {
  Organizasyon: "Organization",
  Sohbet: "Chat",
  Terminaller: "Terminals",
  "Paralel işler": "Parallel work",
  Görevler: "Tasks",
  Değişiklikler: "Changes",
  Hafıza: "Memory",
  "Ekip akışı": "Team feed",
  Kullanım: "Usage",
  "Ekip ayarları": "Team settings",
  Kurulum: "Setup",
  Projeler: "Projects",
  Yönetici: "Manager",
  Geliştirme: "Development",
  "Kod inceleme": "Code review",
  Araştırmacı: "Researcher",
  Editör: "Editor",
  "Ürün yöneticisi": "Product manager",
  "UX tasarımcısı": "UX designer",
  "Veri analisti": "Data analyst",
  Çevirmen: "Translator",
  "İçerik üreticisi": "Content creator",
  Planlamacı: "Planner",
  Geliştirici: "Developer",
  "Test uzmanı": "Tester",
  Eleştirmen: "Critic",
  "Planı çıkar ve görevleri dağıt.": "Plan and delegate tasks.",
  "Uygula, değişiklikleri doğrula ve özetle.":
    "Implement, validate and summarize changes.",
  "Testleri çalıştır ve hataları raporla. Kaynak kodunu değiştirme.":
    "Run tests and report failures. Do not edit source files.",
  "Değişiklikleri incele, riskleri ve sonucu bildir. Dosya değiştirme.":
    "Review changes, risks and results without editing files.",
  "Ajan isteği": "Agent request",
  "Claude yanıtı bekleniyor": "Waiting for Claude",
  Çalışıyor: "Running",
  Tamamlandı: "Completed",
  "Onay bekliyor": "Awaiting approval",
  Durdu: "Paused",
  "İptal edildi": "Cancelled",
  "Proje seç": "Select project",
  "Onay isteği": "Approval requested",
  Düşünüyor: "Thinking",
  "Son terminal çıktısından tahmin edilir": "Estimated from recent output",
  "Çıktı geliyor": "Receiving output",
  "Oturum açık": "Session open",
  "CLI bulundu": "CLI detected",
  Manuel: "Manual",
  "CLI eksik": "Missing CLI",
  "Oturumu kapat": "Close session",
  "Terminali aç": "Open terminal",
  Küçült: "Restore",
  Büyüt: "Maximize",
  "Görevler üzerinden metni Claude’a kopyala ve yanıtını geri getir.":
    "Copy the prompt from Tasks and paste Claude's response back.",
  "CLI bulunamadı. Ekip ayarlarını kontrol et.":
    "CLI not found. Check team settings.",
  "Görev sırasını bekliyor.": "Waiting for a task.",
  "Etkileşimli oturum açabilirsin.": "Open an interactive session.",
  "Klasör seç": "Select folder",
  "CLI varsayılanı": "CLI default",
  "İlk ajan ekibi yönetir. Rolünü kendin yaz veya bir şablon seç. Model alanı boşsa CLI varsayılanı kullanılır. Listeler erişim garantisi vermez.":
    "The first agent leads. Set a role or use a template. Leave the model empty for the CLI default. Listed models may require access.",
  "Claude Code yerine Codex / AGY": "Replace Claude Code with Codex / AGY",
  "AGY modellerini getir": "Fetch AGY models",
  Ad: "Name",
  Rol: "Role",
  "Ajanı kaldır": "Remove agent",
  "Rol şablonu": "Role template",
  "Rol şablonu…": "Role template…",
  "Modeli Claude sohbetinde seç. Kovan yalnızca metin aktarır.":
    "Select the model in Claude. Kovan transfers text only.",
  "Model kimliği": "Model ID",
  "Model seç veya kimlik yaz": "Select or enter model ID",
  Talimat: "Instructions",
  "Yeni ajan": "New agent",
  Uzman: "Specialist",
  "Ajan ekle": "Add agent",
  "Adım süresi (dakika)": "Step timeout (minutes)",
  "CLI bağlantıları": "CLI connections",
  "PATH içinde bulunamadı": "Not found in PATH",
  "Yeniden tara": "Scan again",
  Kaydet: "Save",
  "için metni gözden geçir. Kopyalarken proje bilgilerine dikkat et. Claude sohbetinde modelini kendin seç.":
    "· Check for private details before copying. Choose a model in Claude.",
  "Claude metni": "Claude prompt",
  Kopyalandı: "Copied",
  "Metni kopyala": "Copy prompt",
  "Claude’u aç ↗": "Open Claude ↗",
  "Claude yanıtı": "Claude response",
  "Yanıtı buraya yapıştır": "Paste the response here",
  "Yanıtı ekibe ver": "Share response",
  "İptal et": "Cancel",
  "İstersen bu isteği ve gönderene dönüş adımını plana ekle. Çalıştırmadan önce düzenleyebilirsin.":
    "Add this request and a return step to the plan. You can edit both before running.",
  "Plana ekle": "Add to plan",
  Reddet: "Reject",
  "Çalışma klasörü": "Working folder",
  "Adım ajanı": "Step agent",
  "Yanıtı göster": "Show response",
  "Üstteki ajanı veya görevi değiştirebilirsin. Yeniden deneme adımı baştan çalıştırır. Önce dosya değişikliklerini kontrol et.":
    "Review changes before retrying. You can reassign or edit the step above. It runs again from the beginning.",
  "Onayla ve çalıştır": "Approve and run",
  "Adımı tekrar dene": "Retry step",
  "Görevi iptal et": "Cancel task",
  Durdur: "Stop",
  "EKİP ·": "TEAM ·",
  "Menüyü daralt": "Collapse sidebar",
  "Proje aç": "Open project",
  "Tümünü kapat": "Close all",
  "Tümünü aç": "Open all",
  "Önce çalışacağın projeyi seç…": "Select a project first…",
  "Otomatik görev için açık terminalleri kapat.":
    "Close interactive sessions before starting automation.",
  "Mevcut görevi onayla veya iptal et…": "Approve or cancel the current task…",
  "Ekibin ne yapmasını istiyorsun?": "What should your team do?",
  "Hedef, proje notları ve önceki raporlar seçilen CLI sağlayıcılarına gönderilir. Hesap kotası kullanılabilir.":
    "Selected providers receive the goal, memory and previous reports. Requests may consume quota.",
  Hedef: "Target",
  "Tüm ekip": "Entire team",
  "Her adımı onayla": "Approve each step",
  "Son commit'ten yeni Git worktree oluşturur":
    "Create a Git worktree from HEAD",
  "Ayrı dal": "Separate branch",
  Gönder: "Send",
  "Plan oluştur": "Create plan",
  Kapat: "Close",
  "Yalnızca güvendiğin projeleri aç. CLI araçları bu klasörde çalışır. Otomatik görevler hedefi, proje notlarını ve adım sonuçlarını seçilen sağlayıcılara iletir. Hesap kotan kullanılabilir.":
    "Only open trusted projects. CLI tools run in this folder. Automated tasks share goals, notes and results with selected providers and may use quota.",
  "Henüz görev yok. Projeni açıp hedefini yaz. Yönetici planı hazırladığında burada düzenleyip onaylayabilirsin.":
    "No tasks yet. Open a project and describe your goal. Edit and approve the plan here.",
  "Son görevin raporları ve istekleri. Manuel terminaller birbirlerinin ekranını okuyamaz.":
    "Reports and requests for the last task. Interactive terminals cannot see each other.",
  "Bir ekip görevi başlattığında devirleri burada görebilirsin.":
    "Start a team task to see handoffs.",
  "Plan paylaşıldı": "Plan shared",
  Sırada: "Queued",
  "İstek ·": "Request ·",
  "Görevi yönet": "Manage task",
  "Bu notlar projenin her otomatik adımına eklenir. Parola veya anahtar yazma.":
    "These notes accompany every automated step. Never store passwords or keys.",
  "Ayarlar yeni görevlerde geçerli olur. Kaydetmek için çalışan oturumları kapat.":
    "Changes apply to new tasks. Close active sessions before saving.",
  Planlıyor: "Planning",
  "Yanıt yazıyor": "Writing",
  "Komut çalışıyor": "Running command",
  "Komut bitti": "Command finished",
  "Dosya değişikliği": "File change",
  "Kullanıcı durdurdu": "Stopped by user",
  "Önceki oturum kesildi": "Previous session interrupted",
  "Önce mevcut işi bitirin veya iptal edin":
    "Finish or cancel the current job first",
  "Önce açık terminalleri ve görevleri kapat.":
    "Close running sessions and tasks first.",
  "Ajan meşgul veya mesaj boş": "Agent busy or empty message",
  "Ana klasör temiz olmalı. Önce kendi değişikliklerini kaydet.":
    "Commit or stash your local changes first.",
  "Model kimliği geçersiz": "Invalid model ID",
  "Ekip planını oluştur": "Create a team plan",
  Onaylandı: "Approved",
  Reddedildi: "Rejected",
  "Google hesabı doğrulama istiyor. Antigravity terminalini açıp Google doğrulamasını tamamla. Sonra terminali kapatıp yeniden dene veya adımı başka ajana ata.":
    "Google verification required. Open Antigravity, verify, close the terminal and retry or reassign.",
};
const codes = {
  found: ["CLI bulundu", "CLI detected"],
  verify: ["Hesabını doğrula", "Verification required"],
  signed: ["Oturum algılandı", "Session detected"],
  missing: ["CLI eksik", "Missing CLI"],
  unknown: ["Oturum doğrulanamadı", "Session unconfirmed"],
  checking: ["Kontrol ediliyor", "Checking"],
  current: ["Güncel", "Up to date"],
  downloading: ["İndiriliyor", "Downloading"],
  ready: ["Güncelleme hazır", "Update ready"],
  error: ["Hata", "Error"],
  running: ["Çalışıyor", "Running"],
  paused: ["Durdu", "Paused"],
  done: ["Tamamlandı", "Completed"],
  cancelled: ["İptal edildi", "Cancelled"],
};
export function t(key, en) {
  if (!key) return "";
  if (Object.hasOwn(codes, key)) return codes[key][Number(lang === "en")];
  return lang === "en"
    ? en || (Object.hasOwn(strings, key) ? strings[key] : key)
    : key;
}
