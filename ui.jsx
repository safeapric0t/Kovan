import React, { useState as use, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import {
  Hexagon,
  FolderOpen,
  LayoutGrid,
  ListTodo,
  BookOpen,
  Settings2,
  ChevronDown,
  Plus,
  ArrowUp,
  Maximize2,
  Minimize2,
  Square,
  Play,
  X,
  GitBranch,
  Check,
  Clock3,
  TerminalSquare,
  Network,
  CodeXml,
  ScanSearch,
  FlaskConical,
  Users,
  Trash2,
  PanelLeft,
  History,
  Copy,
  MessagesSquare,
} from "lucide-react";
import "./style.css";
const api = window.kovan,
  terms = new Map(),
  labels = {
    claude: "Claude Code",
    agy: "Antigravity",
    codex: "Codex",
    web: "Claude Web",
  };
const templates = {
  Araştırmacı:
    "Kaynakları karşılaştır. Kanıtları, belirsizlikleri ve bağlantıları özetle.",
  Editör: "Metni hedef kitleye göre düzenle. Anlamı koru ve tekrarları çıkar.",
  "Ürün yöneticisi":
    "Kullanıcı ihtiyaçlarını, öncelikleri ve kabul ölçütlerini belirle.",
  "UX tasarımcısı":
    "Kullanıcı akışını ve erişilebilirliği incele. Somut ekran önerileri ver.",
  "Veri analisti":
    "Veri kalitesini kontrol et. Bulguları hesaplarla ve sınırlamalarıyla açıkla.",
  Çevirmen:
    "Bağlama uygun doğal çeviri yap. Özel adları ve terimleri tutarlı kullan.",
  "İçerik üreticisi": "Hedef kitle ve kanal için özgün içerik hazırla.",
  Planlamacı:
    "Bağımlılıkları ve beklenen çıktıları belirleyerek işleri sırala.",
  Geliştirici: "İstenen özelliği uygula ve doğrula.",
  "Test uzmanı": "Testleri çalıştır ve hataları tekrarlama adımlarını yaz.",
  Eleştirmen: "Sonuçları bağımsız incele. Eksikleri önem sırasına koy.",
};
const colors = [
  "#ffb465",
  "#81b7ff",
  "#68dbb3",
  "#c0a1ff",
  "#ee97c2",
  "#dfdc81",
];
const statuses = {
  request: "Ajan isteği",
  web: "Claude yanıtı bekleniyor",
  running: "Çalışıyor",
  done: "Tamamlandı",
  approval: "Onay bekliyor",
  paused: "Durdu",
  cancelled: "İptal edildi",
};
const name = (p) => p?.split(/[\\/]/).at(-1) || p || "Proje seç";
const time = (t) =>
  new Date(t).toLocaleTimeString("tr", { hour: "2-digit", minute: "2-digit" });
function Badge({ i }) {
  const Icon =
    [Network, CodeXml, FlaskConical, ScanSearch][i] || TerminalSquare;
  return (
    <span className="badge" style={{ "--tone": colors[i % 6] }}>
      <Icon size={19} />
    </span>
  );
}
function Pane({
  a,
  i,
  active,
  opened,
  available,
  ready,
  busy,
  call,
  zoom,
  setZoom,
}) {
  const el = useRef(),
    [activity, describe] = use(""),
    [used, mark] = use(false),
    [last, tick] = use(0);
  useEffect(() => {
    const term = new Terminal({
      fontFamily: "Consolas, monospace",
      fontSize: 14,
      lineHeight: 1.19,
      scrollback: 5000,
      theme: {
        background: "#101115",
        foreground: "#dedee4",
        cursor: "#ffb465",
      },
      allowProposedApi: false,
    });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(el.current);
    terms.set(a.id, {
      write: (s) => {
        mark(true);
        tick(Date.now());
        const line = s.replace(/\x1b\[[0-9;?]*[a-zA-Z]/g, "");
        if (
          /allow this|do you want to proceed|requires approval|approve this/i.test(
            line,
          )
        )
          describe("Onay isteği");
        else if (/\b(thinking|reasoning)\b/i.test(line)) describe("Düşünüyor");
        else if (/\b(working|running|executing)\b/i.test(line))
          describe("Çalışıyor");
        term.write(s);
      },
      term,
    });
    term.onData((s) => api.input(a.id, s));
    term.onResize(({ cols, rows }) => api.size(a.id, cols, rows));
    const ro = new ResizeObserver(() => {
      if (el.current?.clientWidth) fit.fit();
    });
    ro.observe(el.current);
    return () => {
      terms.delete(a.id);
      ro.disconnect();
      term.dispose();
    };
  }, []);
  useEffect(() => {
    if (opened) {
      const t = terms.get(a.id).term;
      api.size(a.id, t.cols, t.rows);
      t.focus();
    }
  }, [opened]);
  useEffect(() => {
    if (last) {
      const timer = setTimeout(() => {
        tick(0);
        describe("");
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [last]);
  const live = opened || active;
  return (
    <section
      className={"pane " + (zoom && zoom !== a.id ? "hidden" : "")}
      style={{ "--tone": colors[i % 6] }}
    >
      <header>
        <Badge i={i} />
        <div>
          <strong>{a.name}</strong>
          <small>{a.role}</small>
        </div>
        <span className="spacer" />
        <span
          title={
            opened ? "Son terminal çıktısından tahmin edilir" : active?.action
          }
          className={"state " + (live ? "on" : "")}
        >
          <i />
          {active?.action ||
            (opened
              ? last
                ? activity || "Çıktı geliyor"
                : "Oturum açık"
              : available
                ? "CLI bulundu"
                : a.cli === "web"
                  ? "Manuel"
                  : "CLI eksik")}
        </span>
        {opened ? (
          <button title="Oturumu kapat" onClick={() => call("close", a.id)}>
            <Square />
          </button>
        ) : (
          ready &&
          available &&
          !busy && (
            <button title="Terminali aç" onClick={() => call("terminal", a.id)}>
              <Play />
            </button>
          )
        )}
        <button
          title={zoom ? "Küçült" : "Büyüt"}
          onClick={() => setZoom(zoom ? null : a.id)}
        >
          {zoom ? <Minimize2 /> : <Maximize2 />}
        </button>
      </header>
      <div className="screen">
        <div className="x" ref={el} />
        {!used && !live && (
          <div className="idle">
            <div>
              <b>❯</b> {a.cli}
              <span className="caret" />
            </div>
            <p>
              {!available
                ? a.cli === "web"
                  ? "Görevler üzerinden metni Claude’a kopyala ve yanıtını geri getir."
                  : "CLI bulunamadı. Ekip ayarlarını kontrol et."
                : !ready
                  ? a.brief.slice(0, 110)
                  : busy
                    ? "Görev sırasını bekliyor."
                    : "Etkileşimli oturum açabilirsin."}
            </p>
            {!ready && available && i === 0 && (
              <button className="soft" onClick={() => call("folder")}>
                <FolderOpen /> Klasör seç
              </button>
            )}
            {ready && available && !busy && (
              <button className="soft" onClick={() => call("terminal", a.id)}>
                <Play /> Terminali aç
              </button>
            )}
          </div>
        )}
      </div>
      <footer>
        <TerminalSquare />
        {labels[a.cli]}
        <span className="spacer" />
        <span className="modelName" title={a.model}>
          {a.cli === "web" ? "Manuel" : a.model || "CLI varsayılanı"}
        </span>
      </footer>
    </section>
  );
}
function Settings({ s, call, close }) {
  const [team, set] = use(s.agents),
    [limit, setLimit] = use(s.limit);
  return (
    <>
      <p>
        İlk ajan ekibi yönetir. Rolünü kendin yaz veya bir şablon seç. Model
        alanı boşsa CLI varsayılanı kullanılır. Listeler erişim garantisi
        vermez.
      </p>
      <div className="row">
        <button
          className="soft"
          onClick={() =>
            set(
              team.map((a, i) =>
                a.cli === "claude"
                  ? { ...a, cli: i === 0 ? "codex" : "agy", model: "" }
                  : a,
              ),
            )
          }
        >
          Claude Code yerine Codex / AGY
        </button>
        <button onClick={() => call("models")}>AGY modellerini getir</button>
      </div>
      {team.map((a, i) => {
        const edit = (o) =>
          set(team.map((x) => (x === a ? { ...a, ...o } : x)));
        return (
          <div className="block" key={a.id}>
            <div className="row">
              <Badge i={i} />
              <input
                aria-label="Ad"
                value={a.name}
                maxLength={20}
                onChange={(e) => edit({ name: e.target.value })}
              />
              <input
                aria-label="Rol"
                value={a.role}
                maxLength={30}
                onChange={(e) => edit({ role: e.target.value })}
              />
              <select
                value={a.cli}
                onChange={(e) => edit({ cli: e.target.value, model: "" })}
              >
                {Object.entries(labels).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              {i > 0 && team.length > 2 && (
                <button
                  title="Ajanı kaldır"
                  onClick={() => set(team.filter((x) => x !== a))}
                >
                  <Trash2 />
                </button>
              )}
            </div>
            <div className="row">
              <select
                aria-label="Rol şablonu"
                value=""
                onChange={(e) => {
                  if (e.target.value)
                    edit({
                      role: e.target.value,
                      brief: templates[e.target.value],
                    });
                }}
              >
                <option value="">Rol şablonu…</option>
                {Object.keys(templates).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
              {a.cli === "web" ? (
                <small>
                  Modeli Claude sohbetinde seç. Kovan yalnızca metin aktarır.
                </small>
              ) : (
                <>
                  <input
                    list={"models" + a.id}
                    aria-label="Model kimliği"
                    placeholder="Model seç veya kimlik yaz"
                    value={a.model || ""}
                    onChange={(e) => edit({ model: e.target.value.trim() })}
                  />
                  <datalist id={"models" + a.id}>
                    {s.models[a.cli].map((m) => (
                      <option value={m} key={m} />
                    ))}
                  </datalist>
                </>
              )}
            </div>
            <textarea
              value={a.brief}
              aria-label="Talimat"
              onChange={(e) => edit({ brief: e.target.value })}
            />
          </div>
        );
      })}
      {
        <button
          onClick={() =>
            set([
              ...team,
              {
                id: "a" + Date.now(),
                name: "Yeni ajan",
                role: "Uzman",
                cli: "codex",
                brief: "",
              },
            ])
          }
        >
          <Plus /> Ajan ekle
        </button>
      }
      <label>
        Adım süresi (dakika)
        <input
          type="number"
          min={1}
          max={180}
          value={limit}
          onChange={(e) => setLimit(+e.target.value)}
        />
      </label>
      <h3>CLI bağlantıları</h3>
      {Object.entries(s.tools).map(([k, v]) => (
        <p key={k}>
          {labels[k]}
          <small>{v || "PATH içinde bulunamadı"}</small>
        </p>
      ))}
      <button onClick={() => call("init")}>Yeniden tara</button>
      <button
        className="primary"
        onClick={() =>
          call("settings", { agents: team, limit }).then((ok) => ok && close())
        }
      >
        Kaydet
      </button>
    </>
  );
}
function Job({ j, call, current }) {
  const [draft, edit] = use(null);
  const [reply, setReply] = use(""),
    [copied, copy] = use(false);
  const who = (id) => j.team.find((a) => a.id === id)?.name;
  useEffect(() => {
    setReply("");
    copy(false);
  }, [j.index]);
  useEffect(() => edit(null), [j.status, j.index]);
  const steps = draft || j.steps.slice(j.index);
  return (
    <div className="block">
      <div className="row">
        <b>{statuses[j.status]}</b>
        <span className="spacer" />
        {new Date(j.created).toLocaleString("tr")}
      </div>
      <h3>{j.goal}</h3>
      {current && j.status === "web" && (
        <>
          <p>
            {who(j.steps[j.index].id)} için metni gözden geçir. Kopyalarken
            proje bilgilerine dikkat et. Claude sohbetinde modelini kendin seç.
          </p>
          <textarea
            aria-label="Claude metni"
            readOnly
            rows={6}
            value={j.steps[j.index].webPrompt}
          />
          <div className="row">
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(j.steps[j.index].webPrompt);
                copy(true);
              }}
            >
              <Copy />
              {copied ? "Kopyalandı" : "Metni kopyala"}
            </button>
            <button onClick={() => call("webOpen")}>Claude’u aç ↗</button>
          </div>
          <textarea
            aria-label="Claude yanıtı"
            rows={5}
            placeholder="Yanıtı buraya yapıştır"
            maxLength={32000}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
          />
          <div className="row">
            <button
              className="primary"
              disabled={!reply.trim()}
              onClick={() => call("webAnswer", reply)}
            >
              Yanıtı ekibe ver
            </button>
            <button onClick={() => call("cancel")}>İptal et</button>
          </div>
        </>
      )}
      {current && j.status === "request" && (
        <>
          <h3>
            {who(j.request.from)} → {who(j.request.to)}
          </h3>
          <p>{j.request.message}</p>
          <p>
            İstersen bu isteği ve gönderene dönüş adımını plana ekle.
            Çalıştırmadan önce düzenleyebilirsin.
          </p>
          <div className="row">
            <button className="primary" onClick={() => call("request", true)}>
              Plana ekle
            </button>
            <button onClick={() => call("request", false)}>Reddet</button>
            <button onClick={() => call("cancel")}>İptal et</button>
          </div>
        </>
      )}
      {j.branch && (
        <p>
          {j.branch} · {j.cwd}
        </p>
      )}
      {current && (
        <button onClick={() => call("show")}>
          <FolderOpen /> Çalışma klasörü
        </button>
      )}
      {j.steps.map(
        (step, i) =>
          step.id && (
            <div className="step" key={i}>
              <div className="row">
                {i < j.index ? <Check /> : <Clock3 />}
                {j.team.find((a) => a.id === step.id)?.name}{" "}
                {j.team.find((a) => a.id === step.id)?.model} {step.decision}
                {step.started && time(step.started)}{" "}
                {step.cost != null && "$" + step.cost.toFixed(3)}{" "}
                {step.usage &&
                  (step.usage.input_tokens || 0) +
                    (step.usage.output_tokens || 0) +
                    " token"}
              </div>
              {current &&
              (j.status === "approval" ||
                (j.status === "paused" && j.index > 0)) &&
              i >= j.index ? (
                <>
                  <select
                    aria-label={"Adım ajanı " + i}
                    value={steps[i - j.index].id}
                    onChange={(e) =>
                      edit(
                        steps.map((s, k) =>
                          k === i - j.index ? { ...s, id: e.target.value } : s,
                        ),
                      )
                    }
                  >
                    {j.team.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} · {labels[a.cli]} {a.model}
                      </option>
                    ))}
                  </select>
                  <textarea
                    value={steps[i - j.index].task}
                    onChange={(e) =>
                      edit(
                        steps.map((s, k) =>
                          k === i - j.index
                            ? { ...s, task: e.target.value }
                            : s,
                        ),
                      )
                    }
                  />
                </>
              ) : (
                <p>{step.task}</p>
              )}
              {step.result && (
                <details>
                  <summary>Yanıtı göster</summary>
                  <pre>{step.result}</pre>
                </details>
              )}
            </div>
          ),
      )}
      {j.error && <pre className="error">{j.error}</pre>}
      {current && j.status === "paused" && j.index > 0 && (
        <p>
          Üstteki ajanı veya görevi değiştirebilirsin. Yeniden deneme adımı
          baştan çalıştırır. Önce dosya değişikliklerini kontrol et.
        </p>
      )}
      {current && ["approval", "paused"].includes(j.status) && (
        <div className="row">
          <button className="primary" onClick={() => call("resume", draft)}>
            {j.status === "approval"
              ? "Onayla ve çalıştır"
              : "Adımı tekrar dene"}
          </button>
          <button onClick={() => call("cancel")}>Görevi iptal et</button>
        </div>
      )}
      {j.status === "running" && (
        <button onClick={() => call("stop")}>
          <Square /> Durdur
        </button>
      )}
    </div>
  );
}
function App() {
  const [s, set] = use(),
    [panel, show] = use(""),
    [err, error] = use(""),
    [goal, write] = use(""),
    [target, to] = use(""),
    [zoom, focus] = use(null),
    [mini, collapse] = use(false),
    [manual, ask] = use(false),
    [isolate, branch] = use(false),
    [memory, note] = use("");
  async function call(op, v) {
    try {
      error("");
      const next = await api.call(op, v);
      set(next);
      return true;
    } catch (e) {
      error(e.message.replace(/^.*?Error: /, ""));
      return false;
    }
  }
  useEffect(() => {
    api.listen(set, (id, s) => terms.get(id)?.write(s));
    call("init");
  }, []);
  const j = s?.jobs?.[0],
    busy = j?.status === "running",
    pending = ["approval", "paused", "web", "request"].includes(j?.status);
  useEffect(() => {
    if (pending) show("Görevler");
  }, [j?.status, j?.index, s?.root]);
  useEffect(() => {
    note(s?.memory || "");
    focus(null);
    to("");
    write("");
  }, [s?.root]);
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") {
        if (panel) show("");
        else focus(null);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [panel]);
  if (!s) return null;
  const team = busy || pending ? j.team : s.agents;
  const active = busy ? j.steps[j.index] : null;
  const locked = busy || s.open.length > 0;
  const close = () => show("");
  const start = async () => {
    if (goal.trim() && s.root && !locked && !pending) {
      focus(null);
      if (await call("start", { goal, target, manual, isolate })) write("");
    }
  };
  return (
    <div className={"app " + (mini ? "mini" : "")}>
      <aside>
        <div className="brand">
          <Hexagon size={30} strokeWidth={3} />
          <strong>Kovan</strong>
        </div>
        <button
          className="project"
          disabled={locked}
          title={s.root || "Proje seç"}
          onClick={() => show("Projeler")}
        >
          <FolderOpen />
          <span>{name(s.root)}</span>
          <ChevronDown />
        </button>
        {[
          [LayoutGrid, "Terminaller"],
          [ListTodo, "Görevler"],
          [BookOpen, "Hafıza"],
          [MessagesSquare, "Ekip akışı"],
          [Settings2, "Ekip ayarları"],
        ].map(([Icon, n], i) => (
          <button
            key={n}
            className={!i ? "selected" : ""}
            title={n}
            disabled={i === 2 && !s.root}
            onClick={() => {
              if (i) show(n);
              else focus(null);
            }}
          >
            <Icon />
            <span>{n}</span>
            {i === 1 && pending && <i />}
          </button>
        ))}
        <div className="caption">EKİP · {team.length}</div>
        {team.map((a, i) => (
          <button
            key={a.id}
            title={a.name}
            onClick={() => focus(zoom === a.id ? null : a.id)}
          >
            <Badge i={i} />
            <span>{a.name}</span>
            <i
              className={
                active?.id === a.id || s.open.includes(a.id) ? "green" : ""
              }
            />
          </button>
        ))}
        <div className="spacer" />
        <button title="Menüyü daralt" onClick={() => collapse(!mini)}>
          <PanelLeft />
          <span>Menüyü daralt</span>
        </button>
      </aside>
      <main>
        <div className="top">
          <h2>Terminaller</h2>
          <span className="count">{s.open.length + Number(busy)} aktif</span>
          <span className="spacer" />
          {!s.root ? (
            <button className="primary" onClick={() => call("folder")}>
              <FolderOpen /> Proje aç
            </button>
          ) : (
            <button
              disabled={busy}
              className="soft"
              onClick={async () => {
                for (const a of team)
                  if (s.open.length ? s.open.includes(a.id) : s.tools[a.cli])
                    await call(s.open.length ? "close" : "terminal", a.id);
              }}
            >
              {s.open.length ? (
                <>
                  <Square />
                  Tümünü kapat
                </>
              ) : (
                <>
                  <Play />
                  Tümünü aç
                </>
              )}
            </button>
          )}
        </div>
        <div className={"grid " + (zoom ? "zoom" : "")}>
          {team.map((a, i) => (
            <Pane
              key={s.root + a.id + a.cli}
              {...{ a, i, call, zoom, busy }}
              ready={!!s.root}
              setZoom={focus}
              available={!!s.tools[a.cli]}
              opened={s.open.includes(a.id)}
              active={active?.id === a.id ? active : null}
            />
          ))}
        </div>
        {j && (
          <div className="row progress">
            <button onClick={() => show("Görevler")}>
              <ListTodo />
              {statuses[j.status]} ·{" "}
              {Math.min(j.index + 1, j.steps.length) - Number(j.direct)}/
              {j.steps.length - Number(j.direct)}
            </button>
            <span>{j.goal}</span>
            {busy && (
              <button onClick={() => call("stop")}>
                <Square /> Durdur
              </button>
            )}
          </div>
        )}
        <div className="composer">
          <textarea
            maxLength={8000}
            placeholder={
              !s.root
                ? "Önce çalışacağın projeyi seç…"
                : s.open.length
                  ? "Otomatik görev için açık terminalleri kapat."
                  : pending
                    ? "Mevcut görevi onayla veya iptal et…"
                    : "Ekibin ne yapmasını istiyorsun?"
            }
            disabled={!s.root || !!s.open.length || pending}
            value={goal}
            onChange={(e) => write(e.target.value)}
            onKeyDown={(e) => {
              if (e.ctrlKey && e.key === "Enter") start();
            }}
          />
          {goal.trim() && (
            <small>
              Hedef, proje notları ve önceki raporlar seçilen CLI
              sağlayıcılarına gönderilir. Hesap kotası kullanılabilir.
            </small>
          )}
          <div className="row">
            <Users />
            <select
              aria-label="Hedef"
              value={target}
              onChange={(e) => to(e.target.value)}
            >
              <option value="">Tüm ekip</option>
              {team.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            {!target && (
              <label>
                <input
                  type="checkbox"
                  checked={manual}
                  onChange={(e) => ask(e.target.checked)}
                />{" "}
                Her adımı onayla
              </label>
            )}
            <label title="Son commit'ten yeni Git worktree oluşturur">
              <input
                type="checkbox"
                checked={isolate}
                onChange={(e) => branch(e.target.checked)}
              />
              <GitBranch /> Ayrı dal
            </label>
            <span className="spacer" />
            <button
              title="Ctrl + Enter"
              className="primary"
              disabled={!goal.trim() || locked || pending || !s.root}
              onClick={start}
            >
              {target ? "Gönder" : "Plan oluştur"}
              <ArrowUp />
            </button>
          </div>
        </div>
      </main>
      {panel && (
        <div
          className="shade"
          onMouseDown={(e) => e.target === e.currentTarget && close()}
        >
          <article>
            <header>
              <h2>{panel}</h2>
              <span className="spacer" />
              <button title="Kapat" onClick={close}>
                <X />
              </button>
            </header>
            {panel === "Projeler" && (
              <>
                <p>
                  Yalnızca güvendiğin projeleri aç. CLI araçları bu klasörde
                  çalışır. Otomatik görevler hedefi, proje notlarını ve adım
                  sonuçlarını seçilen sağlayıcılara iletir. Hesap kotan
                  kullanılabilir.
                </p>
                <button
                  className="primary"
                  onClick={() => call("folder").then((ok) => ok && close())}
                >
                  <Plus /> Klasör seç
                </button>
                {s.recent.map((p) => (
                  <button
                    key={p}
                    onClick={() =>
                      call("folder", p).then((ok) => ok && close())
                    }
                  >
                    <History />
                    {p}
                  </button>
                ))}
              </>
            )}
            {panel === "Görevler" &&
              (j ? (
                s.jobs.map((job, i) => (
                  <Job key={job.id} j={job} current={!i} call={call} />
                ))
              ) : (
                <p>
                  Henüz görev yok. Projeni açıp hedefini yaz. Yönetici planı
                  hazırladığında burada düzenleyip onaylayabilirsin.
                </p>
              ))}
            {panel === "Ekip akışı" && (
              <>
                <p>
                  Son görevin raporları ve istekleri. Manuel terminaller
                  birbirlerinin ekranını okuyamaz.
                </p>
                {!j ? (
                  <p>
                    Bir ekip görevi başlattığında devirleri burada görebilirsin.
                  </p>
                ) : (
                  <>
                    <h3>{j.goal}</h3>
                    {j.steps.map((step, i) => {
                      const agent = j.team.find((x) => x.id === step.id);
                      if (!agent) return null;
                      return (
                        <div className="block" key={i}>
                          <div className="row">
                            <Badge i={j.team.indexOf(agent)} />
                            <b>{agent.name}</b> {labels[agent.cli]}{" "}
                            {agent.model}
                          </div>
                          <p>{step.task}</p>
                          {i > 0 && step.result ? (
                            <pre>{step.result}</pre>
                          ) : (
                            <small>
                              {i < j.index
                                ? "Plan paylaşıldı"
                                : i === j.index
                                  ? statuses[j.status]
                                  : "Sırada"}
                            </small>
                          )}
                          {step.decision && <b>İstek · {step.decision}</b>}
                        </div>
                      );
                    })}
                    <button onClick={() => show("Görevler")}>
                      Görevi yönet
                    </button>
                  </>
                )}
              </>
            )}
            {panel === "Hafıza" && (
              <>
                <p>
                  Bu notlar projenin her otomatik adımına eklenir. Parola veya
                  anahtar yazma.
                </p>
                <textarea
                  rows={15}
                  maxLength={8000}
                  value={memory}
                  onChange={(e) => note(e.target.value)}
                />
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() =>
                    call("memory", memory).then((ok) => ok && close())
                  }
                >
                  Kaydet
                </button>
              </>
            )}
            {panel === "Ekip ayarları" && (
              <>
                {(locked || pending) && (
                  <p>
                    Ayarlar yeni görevlerde geçerli olur. Kaydetmek için çalışan
                    oturumları kapat.
                  </p>
                )}
                <Settings
                  s={s}
                  call={async (op, v) => {
                    const ok = await call(op, v);
                    if (ok) {
                      to("");
                      focus(null);
                    }
                    return ok;
                  }}
                  close={close}
                />
              </>
            )}
          </article>
        </div>
      )}
      {err && (
        <button className="toast" onClick={() => error("")}>
          {err}
          <X />
        </button>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
