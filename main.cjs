const { app, BrowserWindow, dialog, ipcMain, shell } = require("electron");
const { spawn, execFileSync } = require("node:child_process");
const { createInterface } = require("node:readline");
const fs = require("node:fs"),
  path = require("node:path");
const { randomUUID } = require("node:crypto");
const pty = require("node-pty");
const { probe, room, record } = require("./room.cjs");
const { isolate, fallback } = require("./workspace.cjs");
const updates = require("./updates.cjs");
let diagnostics = {},
  update = {},
  ready,
  checking = false;
const {
  providers,
  defaults,
  resolveCLI,
  flags,
  event,
  modelArgs,
  advance,
  failureText,
  respond,
  prompt,
} = require("./engine.cjs");
let w, file, db, root, worker, tools;
const sessions = new Map();
const models = { codex: [], agy: [], claude: ["sonnet", "opus", "haiku"] };
const project = () => db.projects[root];
const current = () => project()?.jobs[0];
const send = (...a) => {
  if (w && !w.isDestroyed()) w.webContents.send(...a);
};
const out = (id, text) => send("output", id, text);
const notify = () => send("state", state());
const hub = room({
  get: () => ({ db, p: project(), root }),
  save,
  notify,
  cli,
  out,
  kill,
});
async function updateNow() {
  if (checking || ready || !db.repo) return;
  checking = true;
  update = { status: "checking" };
  notify();
  try {
    ready = await updates.install(
      db.repo,
      path.join(app.getPath("userData"), "updates"),
      (version) => {
        update = { status: "downloading", version };
        notify();
      },
    );
    update = ready
      ? { status: "ready", version: ready.version }
      : { status: "current" };
  } catch (e) {
    update = { status: "error", error: e.message };
  } finally {
    checking = false;
    notify();
  }
}
const state = () => ({
  lang: db.lang || "tr",
  setup: db.setup || false,
  repo: db.repo || "",
  auto: !!db.auto,
  version: app.getVersion(),
  update,
  diagnostics,
  active: hub.active(),
  root,
  recent: Object.keys(db.projects).reverse(),
  agents: db.agents,
  limit: db.limit,
  tools,
  models,
  open: [...sessions.keys()],
  ...project(),
});
function save() {
  fs.writeFileSync(file + ".tmp", JSON.stringify(db), { mode: 0o600 });
  fs.renameSync(file + ".tmp", file);
  send("state", state());
}
function scan() {
  try {
    const cache = path.join(
      process.env.CODEX_HOME || path.join(app.getPath("home"), ".codex"),
      "models_cache.json",
    );
    models.codex = JSON.parse(fs.readFileSync(cache, "utf8"))
      .models.filter((m) => m.visibility === "list")
      .map((m) => m.slug);
  } catch {}
  tools = Object.fromEntries(
    providers.map((n) => [n, resolveCLI(n)?.at(-1) || null]),
  );
}
function select(dir) {
  root = fs.realpathSync(dir);
  if (!fs.statSync(root).isDirectory()) throw Error("Klasör bulunamadı");
  db.projects[root] ??= { memory: "", jobs: [] };
  db.last = root;
  save();
}
function check(test, message = "İşlem şu anda kullanılamıyor") {
  if (!test) throw Error(message);
}
function cli(a) {
  const cmd = resolveCLI(a.cli);
  check(cmd, a.cli + " PATH içinde bulunamadı");
  return [...cmd, ...modelArgs(a.model)];
}
function terminal(a) {
  check(root && !sessions.has(a.id) && !worker && !hub.active().length);
  const [bin, ...args] = cli(a);
  const t = pty.spawn(bin, args, {
    name: "xterm-256color",
    cwd: root,
    cols: 90,
    rows: 25,
    env: { ...process.env, TERM: "xterm-256color" },
  });
  sessions.set(a.id, t);
  t.onData((s) => {
    if (sessions.get(a.id) === t) out(a.id, s);
  });
  t.onExit(({ exitCode }) => {
    if (sessions.get(a.id) === t) {
      sessions.delete(a.id);
      out(a.id, "\r\n[Oturum kapandı • " + exitCode + "]\r\n");
      send("state", state());
    }
  });
  send("state", state());
}
function kill(child) {
  try {
    if (process.platform === "win32")
      execFileSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
        windowsHide: true,
      });
    else process.kill(-child.pid, "SIGTERM");
  } catch {
    child.kill();
  }
}
function stop(reason) {
  if (worker) {
    const c = worker;
    worker = null;
    clearTimeout(c.timer);
    kill(c);
    const j = current();
    j.status = "paused";
    j.error = reason;
    save();
  }
}
function run() {
  const j = current(),
    s = j.steps[j.index],
    a = j.team.find((x) => x.id === s.id);
  try {
    check(!worker && !sessions.size);
    if (a.cli === "web") {
      j.status = "web";
      j.error = "";
      s.started = Date.now();
      s.webPrompt = prompt(j, j.team, project().memory);
      save();
      return;
    }
    const [bin, ...args] = cli(a);
    const c = spawn(bin, [...args, ...flags(a.cli, !j.index)], {
      cwd: j.cwd,
      windowsHide: true,
      detached: process.platform !== "win32",
    });
    worker = c;
    j.status = "running";
    j.error = "";
    s.started = Date.now();
    s.action = j.index ? "Çalışıyor" : "Planlıyor";
    s.result = "";
    save();
    out(a.id, "\r\n\x1b[33m▶ " + s.task + "\x1b[0m\r\n");
    c.timer = setTimeout(() => stop("Adım süresi doldu"), db.limit * 60000);
    let diagnostic = "",
      answer = "",
      final = "",
      failed = "",
      tail = "";
    function log(str) {
      if (worker !== c || !str) return;
      const clean = String(str).replace(/[\x00-\x09\x0b-\x1f]/g, "");
      tail = (tail + clean).slice(-600);
      out(a.id, clean.replace(/\n/g, "\r\n") + "\r\n");
    }
    c.on("error", (e) => {
      failed = e.message;
    });
    c.stdin.on("error", (e) => {
      if (e.code !== "EPIPE") failed = e.message;
    });
    const text = prompt(j, j.team, project().memory);
    c.stdin.end(
      (a.cli === "agy"
        ? JSON.stringify({ event: "user", message: { content: text } })
        : text) + "\n",
    );
    createInterface({ input: c.stderr }).on("line", (line) => {
      const safe = failureText(line);
      if (safe.startsWith("Google hesabı") || safe.startsWith("CLI oturumu"))
        diagnostic = safe;
      log(safe);
    });
    createInterface({ input: c.stdout }).on("line", (line) => {
      if (worker !== c) return;
      try {
        const e = event(line);
        if (e.fail) failed = failureText(e.log || "CLI hata döndürdü");
        if (e.answer) answer = (answer + e.answer + "\n").slice(-32000);
        if (e.final) final = String(e.final).slice(-32000);
        if (e.cost != null) s.cost = e.cost;
        if (e.usage) s.usage = e.usage;
        if (e.action) {
          s.action = e.action;
          send("state", state());
          log("› " + e.action);
        }
        log(e.fail ? failed : e.log || e.answer || (!answer && e.final));
      } catch {
        log(line);
      }
    });
    c.on("close", (code) => {
      clearTimeout(c.timer);
      if (worker !== c) return;
      worker = null;
      s.result = (final || answer).trim();
      s.finished = Date.now();
      record(project(), a, s, "task");
      const backup =
        !s.original &&
        (failed || code) &&
        fallback(j.team, a, diagnostic || failed || tail);
      if (backup) {
        s.original = a.id;
        s.id = backup.id;
        delete s.usage;
        delete s.cost;
        out(a.id, "\r\nQuota → " + backup.name + "\r\n");
        run();
        return;
      }
      try {
        check(
          !failed && code === 0 && s.result,
          diagnostic ||
            failed ||
            failureText(tail) ||
            "Yanıt alınamadı • " + code,
        );
        advance(j);
      } catch (e) {
        j.status = "paused";
        j.error = e.message;
      }
      save();
      if (j.status === "running") run();
    });
  } catch (e) {
    j.status = "paused";
    j.error = e.message;
    save();
  }
}
function action(op, v) {
  const a = db.agents.find((x) => x.id === v),
    j = current();
  const idle = !worker && !sessions.size && !hub.active().length;
  switch (op) {
    case "language":
      db.lang = v === "en" ? "en" : "tr";
      save();
      break;
    case "setup":
      db.setup = true;
      save();
      break;
    case "preferences":
      check(!checking && !ready);
      if (v.repo) updates.source(v.repo);
      db.repo = v.repo;
      db.auto = !!v.auto && !!v.repo;
      save();
      break;
    case "update":
      check(db.repo, "GitHub: owner/repo");
      updateNow();
      break;
    case "restart":
      check(idle && ready);
      app.relaunch({ execPath: ready.exe, args: [] });
      app.quit();
      break;
    case "chat":
    case "batch":
    case "halt":
    case "apply":
    case "clearChat":
    case "review": {
      check(
        !worker && !sessions.size,
        "Önce açık terminalleri ve görevleri kapat.",
      );
      if (op === "chat" || op === "batch")
        check(
          !j || ["done", "cancelled"].includes(j.status),
          "Önce mevcut işi bitirin veya iptal edin",
        );
      const data = hub.action(op, v);
      if (op === "review") return data;
      break;
    }
    case "export": {
      check(project());
      const output = dialog.showSaveDialogSync(w, {
        defaultPath: "kovan-export.json",
        filters: [{ name: "JSON", extensions: ["json"] }],
      });
      if (output) fs.writeFileSync(output, JSON.stringify(project(), null, 2));
      break;
    }
    case "forget": {
      check(
        idle && project() && (!j || ["done", "cancelled"].includes(j.status)),
      );
      if (
        dialog.showMessageBoxSync(w, {
          message:
            db.lang === "en"
              ? "Erase this project’s local history, notes and chat? Files and branches will remain."
              : "Yerel geçmiş, notlar ve sohbet silinsin mi? Dosyalar ve dallar korunur.",
          buttons: db.lang === "en" ? ["Cancel", "Erase"] : ["Vazgeç", "Sil"],
          cancelId: 0,
        }) === 1
      ) {
        delete db.projects[root];
        delete db.last;
        root = undefined;
        save();
      }
      break;
    }
    case "init":
      scan();
      break;
    case "webOpen":
      shell.openExternal("https://claude.ai/new");
      break;
    case "webAnswer": {
      check(idle && j.status === "web" && v.trim() && v.length <= 32000);
      const s = j.steps[j.index];
      check(
        !/^BLOCKED:/i.test(v.trim()),
        "Claude görevi tamamlayamadı. Yanıtı gözden geçir veya görevi iptal et.",
      );
      s.result = v.trim();
      s.finished = Date.now();
      advance(j);
      if (j.status === "running") j.status = "approval";
      delete s.webPrompt;
      save();
      break;
    }
    case "request":
      check(idle);
      respond(j, v === true);
      save();
      break;
    case "folder": {
      check(idle);
      const dir = v
        ? Object.keys(db.projects).find((x) => x === v)
        : dialog.showOpenDialogSync(w, { properties: ["openDirectory"] })?.[0];
      if (dir) select(dir);
      break;
    }
    case "show":
      if (j) shell.openPath(j.cwd);
      break;
    case "terminal":
      terminal(
        (j && !["done", "cancelled"].includes(j.status)
          ? j.team
          : db.agents
        ).find((x) => x.id === v),
      );
      break;
    case "close":
      sessions.get(v)?.kill();
      break;
    case "settings":
      check(idle && v.agents.length >= 2 && v.limit >= 1 && v.limit <= 180);
      check(
        v.agents.every(
          (x) =>
            (providers.includes(x.cli) || x.cli === "web") &&
            x.name.trim() &&
            x.role.trim() &&
            /^a\d+$/.test(x.id),
        ) && new Set(v.agents.map((x) => x.id)).size === v.agents.length,
      );
      for (const x of v.agents) {
        modelArgs(x.model);
        if (x.fallback)
          check(
            v.agents.some(
              (y) => y.id === x.fallback && x.id !== y.id && y.cli !== "web",
            ),
          );
      }
      db.agents = v.agents;
      db.limit = v.limit;
      save();
      break;
    case "memory":
      check(root && !worker && !hub.active().length);
      project().memory = v.slice(0, 8000);
      save();
      break;
    case "start": {
      check(root && idle && v.goal.trim() && v.goal.length <= 8000);
      check(
        !j || ["done", "cancelled"].includes(j.status),
        "Önce mevcut işi bitirin veya iptal edin",
      );
      const team = structuredClone(db.agents);
      const agent = v.target ? team.find((x) => x.id === v.target) : team[0];
      if (agent.cli !== "web") cli(agent);
      const id = randomUUID().slice(0, 10);
      const { cwd, branch, base } = v.isolate
        ? isolate(root)
        : { cwd: root, branch: "" };
      const steps = v.target
        ? [{}, { id: agent.id, task: v.goal }]
        : [{ id: agent.id, task: "Ekip planını oluştur" }];
      project().jobs.unshift({
        id,
        goal: v.goal,
        team,
        cwd,
        branch,
        base,
        manual: v.manual,
        steps,
        index: v.target ? 1 : 0,
        direct: !!v.target,
        created: Date.now(),
      });
      project().jobs.length = Math.min(project().jobs.length, 40);
      run();
      break;
    }
    case "resume":
      check(idle && ["paused", "approval"].includes(j.status));
      if (v?.length) {
        check(
          v.length === j.steps.length - j.index &&
            v.every(
              (x) =>
                x.task.trim() &&
                x.task.length <= 8000 &&
                j.team.some((a) => a.id === x.id),
            ),
        );
        j.steps.splice(
          j.index,
          v.length,
          ...v.map(({ id, task }) => ({ id, task })),
        );
      }
      run();
      break;
    case "stop":
      stop("Kullanıcı durdurdu");
      break;
    case "cancel":
      check(
        !worker &&
          j &&
          ["paused", "approval", "request", "web"].includes(j.status),
      );
      j.status = "cancelled";
      save();
      break;
    default:
      throw Error("Geçersiz işlem");
  }
  return state();
}
ipcMain.handle("call", async (e, op, v) => {
  if (op === "probe") {
    diagnostics = await probe(cli);
    return state();
  }
  if (op === "models") {
    const [file, ...args] = cli({ cli: "agy" });
    const { stdout } = await require("node:util").promisify(
      require("node:child_process").execFile,
    )(file, [...args, "models"], { timeout: 15000, windowsHide: true });
    models.agy = stdout
      .split(/\r?\n/)
      .filter((line) => line.includes("\t"))
      .map((line) => line.split("\t")[0].trim());
    check(
      models.agy.length,
      "Model listesi alınamadı. Model kimliğini elle yazabilirsin.",
    );
    return state();
  }
  return action(op, v);
});
ipcMain.on("input", (e, id, s) => sessions.get(id)?.write(s));
ipcMain.on("size", (e, id, c, r) => {
  if (c > 1 && r > 1)
    try {
      sessions.get(id)?.resize(c, r);
    } catch {}
});
if (!app.requestSingleInstanceLock()) app.quit();
else
  app.whenReady().then(() => {
    file = path.join(app.getPath("userData"), "workspace.json");
    db = { agents: defaults, projects: {}, limit: 20 };
    if (fs.existsSync(file)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
        check(
          Array.isArray(parsed.agents) &&
            parsed.agents.length >= 2 &&
            parsed.projects &&
            Object.values(parsed.projects).every((p) => Array.isArray(p.jobs)),
        );
        db = parsed;
      } catch {
        const backup = file + ".damaged-" + Date.now();
        fs.renameSync(file, backup);
        dialog.showErrorBox(
          "Kovan kaydı açılamadı",
          "Eski dosya korundu. Varsayılan ekiple başlanacak.\n" + backup,
        );
      }
    }
    for (const p of Object.values(db.projects)) {
      for (const item of [...(p.messages || []), ...(p.batches || [])])
        if (item.status === "running") {
          item.status = "paused";
          item.error = "Önceki oturum kesildi";
        }
      if (p.jobs[0]?.status === "running")
        Object.assign(p.jobs[0], {
          status: "paused",
          error: "Önceki oturum kesildi",
        });
    }
    if (db.last && fs.existsSync(db.last)) root = db.last;
    scan();
    w = new BrowserWindow({
      width: 1480,
      height: 960,
      minWidth: 990,
      minHeight: 730,
      backgroundColor: "#101114",
      autoHideMenuBar: true,
      webPreferences: {
        preload: path.join(__dirname, "preload.cjs"),
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
      },
    });
    w.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    w.webContents.on("will-navigate", (e) => e.preventDefault());
    w.webContents.on("before-input-event", (e, k) => {
      if (k.key === "F5" || (k.control && k.key.toLowerCase() === "r"))
        e.preventDefault();
    });
    w.on("close", (e) => {
      if (worker || sessions.size || hub.active().length) {
        if (
          dialog.showMessageBoxSync(w, {
            message:
              db.lang === "en"
                ? "Close running sessions?"
                : "Çalışan oturumlar kapatılsın mı?",
            buttons:
              db.lang === "en" ? ["Cancel", "Close"] : ["Vazgeç", "Kapat"],
            cancelId: 0,
          }) !== 1
        )
          return e.preventDefault();
        stop("Uygulama kapatıldı");
        for (const task of hub.active()) hub.cancel(task.id);
        for (const t of sessions.values()) t.kill();
      }
    });
    app.on("second-instance", () => {
      w.restore();
      w.focus();
    });
    w.loadFile("dist/index.html");
    if (db.auto) updateNow();
    setInterval(() => {
      if (db.auto) updateNow();
    }, 21600000).unref();
  });
app.on("window-all-closed", () => app.quit());
