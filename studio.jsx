import React, { useState as use, useEffect, useRef } from "react";
import {
  ArrowUp,
  Check,
  GitBranch,
  Monitor,
  RefreshCw,
  Square,
  MessagesSquare,
  FolderOpen,
  Languages,
  Play,
  Download,
  ShieldCheck,
  Radio,
} from "lucide-react";
import { t } from "./language.js";
const names = {
  codex: "Codex",
  agy: "Antigravity",
  claude: "Claude Code",
  web: "Claude Web",
};
const provider = (a) => names[a.cli] + (a.model ? " · " + a.model : "");
export function presets(en) {
  const roles = en
    ? [
        ["Coordinator", "Plan and delegate only necessary steps."],
        ["Developer", "Implement and verify changes."],
        ["Tester", "Test and report failures."],
        ["Reviewer", "Review changes for risks."],
        ["Researcher", "Collect sources and evidence."],
        ["Analyst", "Compare sources and verify assumptions."],
        ["Editor", "Write a clear report with references."],
        ["Strategist", "Define audience, channels and campaign goals."],
        ["Copywriter", "Write original copy for each channel."],
        ["Critic", "Review tone, consistency and claims."],
      ]
    : [
        ["Koordinatör", "Hedefi gerekli adımlara böl ve ekibe dağıt."],
        ["Geliştirici", "Değişiklikleri uygula ve doğrula."],
        ["Test uzmanı", "Testleri çalıştır ve hataları raporla."],
        ["İncelemeci", "Değişiklikleri ve riskleri incele."],
        ["Araştırmacı", "Kaynakları ve kanıtları topla."],
        ["Analist", "Kaynakları karşılaştır, varsayımları doğrula."],
        ["Editör", "Kaynakları belirterek anlaşılır bir rapor yaz."],
        [
          "Stratejist",
          "Hedef kitleyi, kanalları ve kampanya hedeflerini belirle.",
        ],
        ["Metin yazarı", "Her kanal için özgün metinler yaz."],
        ["Eleştirmen", "Dili, tutarlılığı ve iddiaları denetle."],
      ];
  return [1, 4, 7].map((n, i) => ({
    title: [
      t("Yazılım", "Software"),
      t("Araştırma", "Research"),
      t("Pazarlama", "Marketing"),
    ][i],
    agents: [0, n, n + 1, n + 2].map((k, j) => ({
      id: "a" + j,
      name: ["Ada", "Atlas", "Nova", "Mira"][j],
      role: roles[k][0],
      brief: roles[k][1],
      cli: j < 2 ? "codex" : "agy",
    })),
  }));
}
export function MapView({ s, team, active, open, show }) {
  const width = 900,
    height = 206 + Math.ceil((team.length - 1) / 3) * 154;
  const points = team.map((a, i) => ({
    a,
    x: !i
      ? 450
      : 450 +
        (((i - 1) % 3) -
          (Math.min(3, team.length - 1 - Math.floor((i - 1) / 3) * 3) - 1) /
            2) *
          284,
    y: !i ? 68 : 230 + Math.floor((i - 1) / 3) * 154,
  }));
  const last = s.messages?.filter((m) => m.kind === "chat").at(-1);
  const j = s.jobs?.[0];
  const edges = points.slice(1).map(({ a }) => [team[0].id, a.id, false]);
  if (last && last.to !== "user") edges.push([last.from, last.to, true]);
  if (j?.request) edges.push([j.request.from, j.request.to, true]);
  return (
    <div className="org">
      <div className="row">
        <Radio size={16} />
        {t("Canlı ekip", "Live team")}
        <span className="spacer" />
        <button onClick={() => show("Sohbet")}>
          <MessagesSquare />
          {t("Sohbet", "Chat")}
        </button>
      </div>
      <div className="diagram" style={{ height }}>
        <svg
          viewBox={"0 0 " + width + " " + height}
          preserveAspectRatio="none"
          width="100%"
          height={height}
        >
          {edges.map(([from, to, highlight], k) => {
            const p = points.find((q) => q.a.id === from),
              q = points.find((q) => q.a.id === to);
            if (!p || !q) return null;
            const live = highlight || active.some((x) => x.id === to);
            const d =
              p.y === q.y
                ? "M" +
                  p.x +
                  " " +
                  p.y +
                  " Q" +
                  (p.x + q.x) / 2 +
                  " " +
                  (q.y - 165) +
                  " " +
                  q.x +
                  " " +
                  q.y
                : "M" +
                  p.x +
                  " " +
                  p.y +
                  " C" +
                  p.x +
                  " " +
                  (p.y + 105) +
                  " " +
                  q.x +
                  " " +
                  (q.y - 105) +
                  " " +
                  q.x +
                  " " +
                  q.y;
            return (
              <path
                key={k}
                d={d}
                className={live ? "pulse" : ""}
                fill="none"
                stroke={live ? "#ffb35f" : "#4a4d59"}
                strokeWidth="2"
              />
            );
          })}
        </svg>
        {points.map(({ a, x, y }, i) => {
          const task = active.find((x) => x.id === a.id);
          return (
            <button
              key={a.id}
              style={{ left: x / 9 + "%", top: y }}
              className={"person " + (!i ? "lead " : "") + (task ? "live" : "")}
              onClick={() => open(a)}
            >
              <strong>
                <i className={task || s.open.includes(a.id) ? "green" : ""} />{" "}
                {a.name} · {t(a.role)}
              </strong>
              <small>{provider(a)}</small>
              <small>
                {task
                  ? t(task.action)
                  : s.open.includes(a.id)
                    ? t("Oturum açık")
                    : t("Terminali göster", "View terminal")}
              </small>
            </button>
          );
        })}
      </div>
      {last && (
        <button className="snippet" onClick={() => show("Sohbet")}>
          {last.name} →{" "}
          {team.find((a) => a.id === last.to)?.name || t("Sen", "You")} ·{" "}
          {last.text?.slice(-100)}
        </button>
      )}
    </div>
  );
}
function Chat({ s, call, team }) {
  const agents = team.filter((a) => a.cli !== "web" && s.tools[a.cli]);
  const [id, set] = use(agents[0]?.id),
    [text, write] = use(""),
    [relay, allow] = use(false);
  const end = useRef(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [s.messages?.length, s.messages?.at(-1)?.text]);
  const send = async () => {
    if (text.trim() && id && (await call("chat", { id, text, relay })))
      write("");
  };
  return (
    <>
      <p>
        {t(
          "Son 12 mesaj seçtiğin CLI’a iletilir. Sohbet kota kullanır. Aynı anda farklı ajanlara yazabilirsin.",
          "The selected CLI receives the last 12 messages. Chat uses quota. You can message different agents at once.",
        )}
      </p>
      <div className="feed">
        {(s.messages || []).map((m) => (
          <div
            className={"bubble " + (m.from === "user" ? "mine" : "")}
            key={m.key}
          >
            <strong>
              {m.name || t("Sen", "You")} →{" "}
              {team.find((a) => a.id === m.to)?.name || t("Sen", "You")}
            </strong>
            <small>{new Date(m.time).toLocaleTimeString()}</small>
            <pre>{m.text || t(m.action || "")}</pre>
            {m.error && <p className="error">{t(m.error)}</p>}
            {m.status === "running" && (
              <button onClick={() => call("halt", m.id)}>
                <Square />
                {t("Durdur")}
              </button>
            )}
          </div>
        ))}
        <div ref={end} />
      </div>
      <select
        aria-label="Chat agent"
        value={id || ""}
        onChange={(e) => set(e.target.value)}
      >
        {agents.map((a) => (
          <option value={a.id} key={a.id}>
            {a.name} · {provider(a)}
          </option>
        ))}
      </select>
      <textarea
        aria-label="Chat message"
        rows={3}
        maxLength={4000}
        value={text}
        placeholder={t("Mesaj yaz…", "Write a message…")}
        onChange={(e) => write(e.target.value)}
        onKeyDown={(e) => {
          if (e.ctrlKey && e.key === "Enter") send();
        }}
      />
      <label>
        <input
          type="checkbox"
          checked={relay}
          onChange={(e) => allow(e.target.checked)}
        />
        {t(
          "Diğer CLI ajanlarına en fazla iki otomatik aktarım izni ver",
          "Allow up to two automatic handoffs to other CLI agents",
        )}
      </label>
      <div className="row">
        <button
          className="primary"
          disabled={!id || !text.trim() || s.active.some((a) => a.id === id)}
          onClick={send}
        >
          <ArrowUp />
          {t("Gönder")}
        </button>
        <button
          onClick={() => {
            if (confirm(t("Sohbet silinsin mi?", "Clear chat?")))
              call("clearChat");
          }}
        >
          {t("Sohbeti sil", "Clear chat")}
        </button>
      </div>
    </>
  );
}
function Parallel({ s, call, team, inspect }) {
  const [tasks, set] = use({});
  const rows = team.filter((a) => a.cli !== "web" && s.tools[a.cli]);
  const items = rows
    .filter((a) => tasks[a.id]?.trim())
    .map((a) => ({ id: a.id, task: tasks[a.id] }));
  return (
    <>
      <p>
        {t(
          "Bağımsız işler için 2–6 ajana görev yaz. Her ajan son Git commit’inden ayrı bir dalda başlar. Diğer görevler ve proje notları her seçili CLI’a gönderilir.",
          "Give independent tasks to 2–6 agents. Each starts on a separate branch from the last Git commit. Tasks and project notes are shared with each selected CLI.",
        )}
      </p>
      {rows.map((a) => (
        <div key={a.id}>
          <strong>
            {a.name} · {provider(a)}
          </strong>
          <textarea
            aria-label={"Parallel " + a.name}
            maxLength={4000}
            placeholder={t(
              "Görev yaz veya boş bırak",
              "Add a task or leave blank",
            )}
            value={tasks[a.id] || ""}
            onChange={(e) => set({ ...tasks, [a.id]: e.target.value })}
          />
        </div>
      ))}
      <button
        className="primary"
        disabled={!!s.active.length || items.length < 2 || items.length > 6}
        onClick={async () => {
          if (await call("batch", items)) set({});
        }}
      >
        <Play />
        {t("Paralel başlat", "Start in parallel")} · {items.length}
      </button>
      {(s.batches || []).map((b) => (
        <div className="block" key={b.key}>
          <b>
            {b.name || b.id} · {t(b.status)}
          </b>
          <strong>{b.task}</strong>
          <small>{b.cwd}</small>
          {b.original && (
            <small>
              {t("Yedek ajan", "Fallback")} · {b.original} → {b.id}
            </small>
          )}
          <pre>{b.result || b.error || t(b.action || "")}</pre>
          {b.status === "running" ? (
            <button onClick={() => call("halt", b.id)}>
              <Square />
              {t("Durdur")}
            </button>
          ) : (
            <button onClick={() => inspect(b.key)}>
              <GitBranch />
              {t("Değişiklikler")}
            </button>
          )}
        </div>
      ))}
    </>
  );
}
function Review({ s, call, which }) {
  const [id, set] = use(which || ""),
    [result, put] = use(),
    [error, fail] = use(""),
    [wait, pause] = use(false);
  const items = [
    ...(s.batches || []),
    ...(s.jobs || []).filter((j) => j.branch),
  ];
  const item = items.find((i) => (i.key || i.id) === id);
  async function load() {
    pause(true);
    fail("");
    put(null);
    try {
      put(await window.kovan.call("review", { id }));
    } catch (e) {
      fail(e.message);
    } finally {
      pause(false);
    }
  }
  useEffect(() => {
    load();
  }, [id]);
  return (
    <>
      <div className="row">
        <select
          aria-label="Worktree"
          value={id}
          onChange={(e) => set(e.target.value)}
          disabled={wait}
        >
          <option value="">{t("Ana klasör", "Project folder")}</option>
          {items.map((i) => (
            <option key={i.branch} value={i.key || i.id}>
              {i.branch} · {i.goal || i.task}
            </option>
          ))}
        </select>
        <button disabled={wait} onClick={load}>
          <RefreshCw />
          {t("Yenile", "Refresh")}
        </button>
      </div>
      <p>{item?.cwd || s.root}</p>
      {error && <pre className="error">{error}</pre>}
      {result && (
        <>
          <pre>{result.stat || t("Değişiklik yok", "No changes")}</pre>
          {result.large && (
            <p>
              {t(
                "Önizleme kesildi. Manuel inceleme gerekli.",
                "Preview truncated. Review manually.",
              )}
            </p>
          )}
          {result.patch && (
            <pre className="diff">
              {result.patch.split("\n").map((line, i) => (
                <div
                  className={
                    line[0] === "+" ? "plus" : line[0] === "-" ? "minus" : ""
                  }
                  key={i}
                >
                  {line || " "}
                </div>
              ))}
            </pre>
          )}
          {item && result.safe && !item.applied && (
            <button
              className="primary"
              onClick={async () => {
                if (
                  confirm(
                    t(
                      "İncelenen yamayı temiz ana klasöre uygula? Commit oluşturulmaz.",
                      "Apply the reviewed patch to your clean project? No commit will be made.",
                    ),
                  )
                )
                  await call("apply", { id, hash: result.hash });
              }}
            >
              <Check />
              {t("Onayla ve uygula", "Approve and apply")}
            </button>
          )}
          {item?.applied && <b>{t("Uygulandı", "Applied")}</b>}
          {!item && (
            <small>
              {t(
                "Ana klasördeki değişiklikler zaten diskte. Önceden onaylamak için Ayrı dal seç.",
                "Changes here are already on disk. Use a separate branch for pre-approval.",
              )}
            </small>
          )}
        </>
      )}
    </>
  );
}
function Health({ s, call }) {
  const [busy, set] = use(false);
  return (
    <>
      {Object.entries(s.tools).map(([k, path]) => (
        <div key={k} className="block">
          <b>
            {names[k]} ·{" "}
            {path ? t(s.diagnostics.checks?.[k] || "found") : t("missing")}
          </b>
          <small>{path || t("CLI bulunamadı", "CLI not found")}</small>
        </div>
      ))}
      <button
        className="soft"
        disabled={busy}
        onClick={async () => {
          set(true);
          await call("init");
          await call("probe");
          set(false);
        }}
      >
        <ShieldCheck />
        {busy
          ? t("Kontrol ediliyor", "Checking")
          : t("Hesapları kontrol et", "Check accounts")}
      </button>
      <p>
        {t(
          "Oturum ve kota komutlarını kullanır. Görev göndermez. Giriş gerekirse terminali aç. Claude Web elle çalışır.",
          "Checks login and quota commands without sending prompts. Open a terminal to sign in. Claude Web is manual.",
        )}
      </p>
      {(s.diagnostics.quota || []).map(([k, v], i) => (
        <small key={i}>
          AGY · {k} · {v}
        </small>
      ))}
    </>
  );
}
function Usage({ s, call }) {
  const ledger = s.ledger || [];
  return (
    <>
      <h3>
        {t("Proje kullanımı", "Project usage")} · {ledger.length}
      </h3>
      <p>
        {t(
          "Son 1000 otomatik çağrıda bildirilen değerler. Eksik veriler çizgiyle gösterilir. Terminal oturumları dahil değildir.",
          "Reported values from the last 1,000 automatic calls. Dashes indicate missing data. Manual terminals are excluded.",
        )}
      </p>
      {["codex", "agy", "claude"].map((k) => {
        const list = ledger.filter((x) => x.provider === k),
          u = list.filter((x) => x.usage),
          c = list.filter((x) => x.cost != null);
        return (
          <div key={k} className="block">
            <b>
              {names[k]} · {list.length} {t("çağrı", "calls")}
            </b>
            <div className="row">
              {u.length
                ? u
                    .reduce(
                      (n, x) =>
                        n +
                        Number(x.usage.input_tokens || 0) +
                        Number(x.usage.output_tokens || 0),
                      0,
                    )
                    .toLocaleString()
                : "—"}{" "}
              token ·{" "}
              {c.length
                ? "$" + c.reduce((n, x) => n + Number(x.cost), 0).toFixed(4)
                : "—"}
            </div>
            <small>
              {[
                ...new Set(
                  list.map(
                    (x) => x.name + " / " + (x.model || t("CLI varsayılanı")),
                  ),
                ),
              ].join(", ")}
            </small>
          </div>
        );
      })}
      <Health {...{ s, call }} />
    </>
  );
}
function Options({ s, call, show, close }) {
  const [repo, set] = use(s.repo),
    [auto, toggle] = use(s.auto);
  return (
    <>
      <div className="row">
        <Languages />
        <button
          className={s.lang === "tr" ? "soft" : ""}
          onClick={() => call("language", "tr")}
        >
          Türkçe
        </button>
        <button
          className={s.lang === "en" ? "soft" : ""}
          onClick={() => call("language", "en")}
        >
          English
        </button>
      </div>
      <h3>1 · {t("Bağlantılar", "Connections")}</h3>
      <Health {...{ s, call }} />
      <h3>2 · {t("Ekibini kur", "Build your team")}</h3>
      <p>
        {t(
          "Ekip ayarlarında şablon, model ve yedek ajan seç. Yalnızca güvendiğin klasörleri aç.",
          "Choose a template, model and fallback in team settings. Only open trusted projects.",
        )}
      </p>
      <div className="row">
        <button className="soft" onClick={() => show("Ekip ayarları")}>
          {t("Ekip ayarları")}
        </button>
        <button onClick={() => call("folder")}>
          <FolderOpen />
          {t("Proje aç")}
        </button>
      </div>
      <button
        className="primary"
        onClick={async () => {
          if (await call("setup")) close();
        }}
      >
        {t("Kurulumu tamamla", "Finish setup")}
      </button>
      <h3>
        3 · {t("Güncellemeler", "Updates")} · v{s.version}
      </h3>
      <p>
        {t(
          "Kovan’ın GitHub yayın deposunu gir. İmzalı yeni sürümler ayrı klasöre kurulur. Geçiş için yeniden başlat.",
          "Enter the GitHub release repository. Signed builds install side by side. Restart to switch.",
        )}
      </p>
      <input
        placeholder="owner/repo"
        value={repo}
        onChange={(e) => set(e.target.value.trim())}
      />
      <label>
        <input
          type="checkbox"
          checked={auto}
          onChange={(e) => toggle(e.target.checked)}
        />
        {t(
          "Açılışta ve altı saatte bir otomatik güncelle",
          "Automatically update on launch and every six hours",
        )}
      </label>
      <div className="row">
        <button onClick={() => call("preferences", { repo, auto })}>
          {t("Kaydet")}
        </button>
        <button
          disabled={!repo}
          onClick={async () => {
            if (await call("preferences", { repo, auto })) call("update");
          }}
        >
          <Download />
          {t("Şimdi güncelle", "Update now")}
        </button>
      </div>
      <p>
        {t(s.update.status || "")} {s.update.version} {s.update.error}
      </p>
      {s.update.status === "ready" && (
        <button className="primary" onClick={() => call("restart")}>
          {t("Yeniden başlat", "Restart")}
        </button>
      )}
      {s.root && (
        <>
          <h3>{t("Yerel veriler", "Local data")}</h3>
          <p>
            {t(
              "Dışa aktarılan kayıtlar özel bilgiler içerebilir.",
              "Exports may include private information.",
            )}
          </p>
          <div className="row">
            <button onClick={() => call("export")}>
              {t("Dışa aktar", "Export")}
            </button>
            <button onClick={() => call("forget")}>
              {t("Proje kaydını sil", "Delete project history")}
            </button>
          </div>
        </>
      )}
    </>
  );
}
export function Studio(props) {
  const View = {
    Sohbet: Chat,
    "Paralel işler": Parallel,
    Değişiklikler: Review,
    Kullanım: Usage,
    Kurulum: Options,
  }[props.panel];
  return View ? <View {...props} /> : null;
}
