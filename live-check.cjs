// Opt-in only. One manager call and at most one worker call.
const { _electron } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
(async () => {
  if (process.argv[2] !== "--use-quota")
    throw Error("Explicit --use-quota required");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kovan-live-")),
    dir = path.join(tmp, "blank");
  fs.mkdirSync(dir);
  const exe = process.argv[3];
  const app = await _electron.launch({
    executablePath: exe ? path.resolve(exe) : undefined,
    args: [
      ...(exe ? [] : ["."]),
      "--user-data-dir=" + path.join(tmp, "profile"),
    ],
  });
  try {
    const page = await app.firstWindow();
    await page.locator(".pane").first().waitFor();
    await app.evaluate(({ dialog }, dir) => {
      dialog.showOpenDialogSync = () => [dir];
      dialog.showMessageBoxSync = () => 1;
    }, dir);
    const call = (op, v) =>
      page.evaluate(([op, v]) => window.kovan.call(op, v), [op, v]);
    const s = await call("folder");
    assert.equal(s.root, fs.realpathSync(dir));
    assert.equal(s.memory, "");
    assert.equal(s.jobs.length, 0);
    const team = [
      {
        id: "a0",
        name: "Ada",
        role: "Planner",
        brief: "Do not use tools. Plan one step only.",
        cli: "codex",
      },
      {
        id: "a1",
        name: "Nova",
        role: "Echo",
        brief: "Do not use tools. Reply with only KOVAN_OK.",
        cli: "agy",
      },
    ];
    await call("settings", { agents: team, limit: 2 });
    const goal =
      "Do not use any tools or access files. Plan exactly one task for a1 with this exact task text: Reply only KOVAN_OK";
    await call("start", { goal, manual: true });
    async function wait() {
      let j;
      for (let i = 0; i < 130; i++) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        j = (await call("init")).jobs[0];
        if (j.status !== "running") break;
      }
      console.log(
        j.status,
        j.error ? "CLI action required" : "",
        j.steps.map((s) => s.id),
      );
      return j;
    }
    const j = await wait();
    assert.equal(j.status, "approval");
    assert.equal(j.steps.length, 2);
    assert.equal(j.steps[1].id, "a1");
    assert.match(j.steps[1].task, /^Reply only KOVAN_OK[.]?$/i);
    await call("resume");
    const done = await wait();
    assert.equal(done.status, "done");
    assert.equal(done.steps[1].result, "KOVAN_OK");
    assert.deepEqual(fs.readdirSync(dir), []);
    console.log("LIVE CHECK OK");
  } finally {
    await app.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
