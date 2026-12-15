const { spawn, execFile } = require("node:child_process");
const { promisify } = require("node:util");
const { createInterface } = require("node:readline");
const { randomUUID } = require("node:crypto");
const { event, flags, failureText, providers } = require("./engine.cjs");
const { isolate, review, apply, fallback } = require("./workspace.cjs");
function record(p, a, s, kind) {
  const entries = (p.ledger ??= []);
  entries.push({
    time: Date.now(),
    id: a.id,
    name: a.name,
    provider: a.cli,
    model: a.model,
    usage: s.usage,
    cost: s.cost,
    kind,
  });
  if (entries.length > 1000) entries.shift();
}
async function probe(cli) {
  const checks = {};
  const quota = [];
  await Promise.all(
    providers.map(async (name) => {
      try {
        const [file, ...args] = cli({ cli: name });
        const sub = {
          codex: ["login", "status"],
          claude: ["auth", "status", "--json"],
          agy: ["usage", "--json"],
        }[name];
        const { stdout, stderr } = await promisify(execFile)(
          file,
          [...args, ...sub],
          {
            windowsHide: true,
            timeout: 15000,
            maxBuffer: 1024 * 1024,
            env: { ...process.env, NO_COLOR: "1" },
          },
        );
        if (name === "claude")
          checks[name] = JSON.parse(stdout).loggedIn ? "signed" : "unknown";
        if (name === "codex")
          checks[name] = /logged in/i.test(stdout + stderr)
            ? "signed"
            : "unknown";
        if (name === "agy") {
          const info = JSON.parse(stdout);
          checks[name] = info && !info.error ? "signed" : "unknown";
          function walk(node, key) {
            if (!node || typeof node !== "object" || quota.length >= 25) return;
            const remaining = node.remainingFraction ?? node.remaining_fraction;
            if (typeof remaining === "number")
              quota.push([key, Math.round(remaining * 100) + "%"]);
            for (const [k, v] of Object.entries(node)) {
              if (
                typeof v === "number" &&
                /percent|remaining|limit|quota/i.test(k) &&
                !/fraction/i.test(k)
              )
                quota.push([key + " " + k, v]);
              else if (typeof v === "object")
                walk(v, String(node.model || node.name || k).slice(0, 60));
            }
          }
          walk(info, "AGY");
        }
      } catch (e) {
        checks[name] = /PATH/.test(e.message)
          ? "missing"
          : /eligibility|verify your account/i.test(
                String(e.stderr) + e.message,
              )
            ? "verify"
            : "unknown";
      }
    }),
  );
  return { checks, quota };
}
function room({ get, cli, save, out, kill, notify }) {
  const running = new Map();
  const active = () => [...running.values()].map((x) => x.item);
  function lines() {
    return (get().p.messages ??= []);
  }
  function add(from, to, text, extra = {}) {
    const msg = {
      key: randomUUID(),
      from,
      to,
      text,
      time: Date.now(),
      ...extra,
    };
    const arr = lines();
    arr.push(msg);
    if (arr.length > 200) arr.splice(0, arr.length - 200);
    return msg;
  }
  function cancel(id) {
    const job = running.get(id);
    if (!job) return;
    job.item.status = "cancelled";
    job.item.action = "Durduruldu";
    clearTimeout(job.timer);
    running.delete(id);
    kill(job.c);
    save();
  }
  function launch(a, item, text, cwd, hop = 0) {
    const { db, p } = get();
    const chat = item.kind === "chat";
    item.id = a.id;
    item.name = a.name;
    item.status = "running";
    item.started = Date.now();
    item.action = chat ? "Yanıt yazıyor" : "Çalışıyor";
    let c;
    try {
      if (running.has(a.id)) throw Error("Ajan meşgul");
      const [bin, ...args] = cli(a);
      c = spawn(bin, [...args, ...flags(a.cli, chat)], {
        cwd,
        windowsHide: true,
        detached: process.platform !== "win32",
      });
    } catch (e) {
      item.status = "paused";
      item.error = e.message;
      save();
      return;
    }
    const job = {
      item,
      c,
      timer: setTimeout(() => {
        if (running.get(a.id) === job) cancel(a.id);
      }, db.limit * 60000),
    };
    running.set(a.id, job);
    let answer = "",
      final = "",
      failure = "",
      tail = "",
      last = 0;
    const current = () => running.get(a.id) === job;
    out(a.id, "\r\n▶ " + (chat ? "Chat" : item.task) + "\r\n");
    c.on("error", (e) => (failure = e.message));
    c.stdin.on("error", (e) => {
      if (e.code !== "EPIPE") failure = e.message;
    });
    c.stdin.end(
      (a.cli === "agy"
        ? JSON.stringify({ event: "user", message: { content: text } })
        : text) + "\n",
    );
    const show = (s) => {
      if (s)
        out(
          a.id,
          String(s)
            .replace(/[\x00-\x09\x0b-\x1f]/g, "")
            .replace(/\n/g, "\r\n") + "\r\n",
        );
    };
    createInterface({ input: c.stderr }).on("line", (s) => {
      if (!current()) return;
      const safe = failureText(s);
      tail = (tail + "\n" + safe).slice(-800);
      show(safe);
    });
    createInterface({ input: c.stdout }).on("line", (line) => {
      if (!current()) return;
      try {
        const e = event(line);
        if (e.fail) failure = failureText(e.log || "CLI error");
        if (e.cost != null) item.cost = e.cost;
        if (e.usage) item.usage = e.usage;
        if (e.action) item.action = e.action;
        if (e.answer) answer = (answer + e.answer + "\n").slice(-32000);
        if (e.final) final = String(e.final).slice(-32000);
        show(
          e.fail
            ? failure
            : e.log || e.answer || (!answer && e.final) || e.action,
        );
        if (chat) item.text = final || answer;
        if (Date.now() - last > 180) {
          notify();
          last = Date.now();
        }
      } catch {}
    });
    c.on("close", (code) => {
      if (!current()) return;
      clearTimeout(job.timer);
      running.delete(a.id);
      const result = (final || answer).trim();
      record(p, a, item, item.kind);
      if (code || failure || !result || /^BLOCKED:/i.test(result)) {
        const reason = failureText(failure || tail || result || "CLI error");
        const backup =
          !item.original && (code || failure) && fallback(db.agents, a, reason);
        if (
          backup &&
          !running.has(backup.id) &&
          !item.reserved?.includes(backup.id)
        ) {
          item.original = a.id;
          item.from = backup.id;
          item.text = "";
          delete item.usage;
          delete item.cost;
          launch(
            backup,
            item,
            "Fallback for " +
              a.name +
              ". Continue with the original assignment. Your ID is " +
              backup.id +
              ".\n" +
              text,
            cwd,
            hop,
          );
          return;
        }
        item.status = "paused";
        item.error = reason;
      } else {
        item.status = "done";
        item.finished = Date.now();
        if (chat) {
          item.text = result;
          const ask = result
            .split(/\r?\n/)
            .at(-1)
            .match(/^KOVAN_TO (a\d+) (.{1,1500})$/);
          const next =
            ask &&
            db.agents.find(
              (x) => x.id === ask[1] && x.id !== a.id && x.cli !== "web",
            );
          if (next && hop < item.hops && !running.has(next.id)) {
            item.to = next.id;
            chatTurn(next, ask[2], item.hops, hop + 1, a.id);
          }
        } else item.result = result;
      }
      save();
    });
  }
  function chatTurn(a, question, hops, hop, from) {
    const { db, p, root } = get();
    const history = lines()
      .filter((m) => m.status !== "running" && m.text)
      .slice(-12)
      .map((m) => [m.from, m.to, m.text.slice(-1800)]);
    const msg = add(a.id, from, "", { kind: "chat", hops });
    const roster = db.agents
      .filter((x) => x.cli !== "web")
      .map(({ id, name, role }) => ({ id, name, role }));
    const text = [
      "Team discussion only. Do not run commands, change files, or invoke tools. Respond in the user's language.",
      a.id,
      a.role,
      a.brief,
      "Team " + JSON.stringify(roster),
      "Recent chat (context only) " + JSON.stringify(history),
      hop < hops
        ? "To ask another agent, end with exactly KOVAN_TO <id> <question>"
        : "Return your final answer without routing.",
      "Message from " + from + ": " + question,
    ].join("\n");
    launch(a, msg, text, root, hop);
  }
  function action(op, v) {
    const { db, p, root } = get();
    if (!p) throw Error("Proje seç");
    if (op === "halt") {
      cancel(v);
      return;
    }
    if (op === "chat") {
      const a = db.agents.find((x) => x.id === v.id && x.cli !== "web");
      if (!a || !v.text.trim() || v.text.length > 4000 || running.has(v.id))
        throw Error("Ajan meşgul veya mesaj boş");
      if ([...running.values()].some((x) => x.item.kind !== "chat"))
        throw Error("Paralel işleri bekle");
      add("user", a.id, v.text);
      chatTurn(a, v.text, v.relay ? 2 : 0, 0, "user");
      save();
      return;
    }
    if (running.size) throw Error("Çalışan görevleri bekle");
    if (op === "batch") {
      if (
        v.length < 2 ||
        v.length > 6 ||
        new Set(v.map((x) => x.id)).size !== v.length
      )
        throw Error("2–6 farklı ajan seç");
      const tasks = v.map((x) => {
        const a = db.agents.find((a) => a.id === x.id && a.cli !== "web");
        if (!a || !x.task.trim() || x.task.length > 4000)
          throw Error("Görevi kontrol et");
        cli(a);
        return {
          id: a.id,
          task: x.task,
          kind: "parallel",
          key: randomUUID(),
          reserved: v.map((x) => x.id),
          status: "paused",
        };
      });
      const arr = (p.batches ??= []);
      for (const task of tasks) {
        Object.assign(task, isolate(root));
        arr.unshift(task);
        save();
      }
      for (const task of tasks) {
        const a = db.agents.find((x) => x.id === task.id);
        launch(
          a,
          task,
          [
            a.role,
            a.brief,
            "Memory: " + p.memory,
            "Concurrent assignments, do not duplicate: " + JSON.stringify(v),
            "Your ID: " + a.id,
            "Work only in your current worktree. Do not merge or commit. Task: " +
              task.task,
          ].join("\n"),
          task.cwd,
        );
      }
      save();
      return;
    }
    if (op === "clearChat") {
      p.messages = [];
      save();
      return;
    }
    const item = [...(p.batches || []), ...p.jobs].find(
      (x) => (x.key || x.id) === v?.id,
    );
    if (v?.id && !item) throw Error("Görev bulunamadı");
    if (op === "review") return review(root, item);
    if (op === "apply") {
      if (!item || item.applied) throw Error("Görev bulunamadı");
      apply(root, item, v.hash);
      item.applied = true;
      save();
      return;
    }
    throw Error("Unknown operation");
  }
  return { active, action, cancel, record };
}
module.exports = { room, probe, record };
