const { _electron } = require("playwright");
const path = require("node:path"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
(async () => {
  const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "kovan-test-"));
  const script = path.join(tmp, "node_modules/@openai/codex/bin/codex.js");
  fs.mkdirSync(path.dirname(script), { recursive: true });
  fs.writeFileSync(
    script,
    `if(process.argv.includes("exec")){
      const text=require("fs").readFileSync(0,"utf8")
      if(text.includes("STOP_TEST"))setInterval(()=>{},5000)
      else if(text.includes("QUOTA_TEST")&&process.argv.includes("demo-model")){
        console.error("usage limit exceeded");process.exitCode=1
      }
      else if(text.startsWith("Team discussion")){
        console.log(JSON.stringify({type:"turn.completed",usage:{input_tokens:120,output_tokens:10}}))
        console.log(JSON.stringify({type:"item.completed",item:{type:"agent_message",text:text.includes("Message from user:")?"KOVAN_TO a2 Please review":"RELAY_OK"}}))
      }
      else if(text.includes("Concurrent assignments")){
        const id=text.match(/Your ID: (a[0-9]+)/)[1]
        require("fs").writeFileSync(id+".txt","parallel "+id+"\\n")
        setTimeout(()=>console.log(JSON.stringify({type:"item.completed",item:{type:"agent_message",text:"BATCH_OK"}})),900)
      }
      else if(text.includes("AUTH_TEST")&&process.argv.includes("demo-model")){
        console.error("Eligibility check failed: Verify your account")
        console.error("https://accounts.google.com/v3/signin/continue?plt=example")
        process.exitCode=1
      }else console.log(JSON.stringify({type:"item.completed",item:{type:"agent_message",text:text.includes("Sadece planla")?JSON.stringify([{id:"a1",task:"Test A"},{id:"a2",task:"Test B"}]):"Bitti"}}))
    }else{console.log("PTY OK");process.stdin.resume()}`,
  );
  const exe = process.argv[2];
  const launch = () =>
    _electron.launch({
      executablePath: exe ? path.resolve(exe) : undefined,
      args: [...(exe ? [] : ["."]), "--user-data-dir=" + tmp],
      env: { ...process.env, PATH: tmp + path.delimiter + process.env.PATH },
      timeout: 15000,
    });
  let app = await launch();
  try {
    const page = await app.firstWindow();
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.locator(".pane").first().waitFor();
    console.log(await page.locator("body").innerText());
    await page.screenshot({ path: ".preview/start.png" });
    await app.evaluate(({ dialog }, tmp) => {
      dialog.showOpenDialogSync = () => [tmp];
      dialog.showMessageBoxSync = () => 1;
    }, tmp);
    await page.getByText("Proje aç").click();
    await page.evaluate(async (tmp) => {
      const s = await window.kovan.call("init");
      if (!s.tools.codex.startsWith(tmp)) throw Error("Mock missing");
      await window.kovan.call("settings", {
        agents: s.agents.map((a) => ({ ...a, cli: "codex" })),
        limit: 1,
      });
    }, tmp);
    await page.getByText("Tümünü aç").click();
    await page.getByText("4 aktif").waitFor();
    await page.waitForFunction(
      () =>
        document.querySelectorAll(".xterm-rows").length === 4 &&
        [...document.querySelectorAll(".xterm-rows")].every((x) =>
          x.textContent.includes("PTY OK"),
        ),
    );
    await page.getByText("Tümünü kapat").click();
    await page.getByText("0 aktif").waitFor();
    await page.locator(".composer textarea").fill("Merhaba");
    await page.getByText("Plan oluştur").click();
    await page.getByText("Onayla ve çalıştır").click();
    await page
      .locator("article .block")
      .first()
      .getByText("Tamamlandı")
      .waitFor();
    const j = await page.evaluate(
      async () => (await window.kovan.call("init")).jobs[0],
    );
    assert.equal(j.steps[2].result, "Bitti");
    await page.keyboard.press("Escape");
    await page.getByTitle("Ekip ayarları").click();
    await page.getByLabel("Rol şablonu").nth(1).selectOption("Editör");
    await page.getByLabel("Model kimliği").first().fill("demo-model");
    await page
      .locator("article .block")
      .nth(1)
      .locator("select")
      .first()
      .selectOption("web");
    await page.getByText("Kaydet", { exact: true }).click();
    await page.locator(".composer select").selectOption("a1");
    await page.locator(".composer textarea").fill("Deneme");
    await page.getByText("Gönder", { exact: true }).click();
    const text = await page.getByLabel("Claude metni").inputValue();
    for (const t of ["demo-model", "Editör", "Deneme"])
      assert.ok(text.includes(t));
    await page
      .getByLabel("Claude yanıtı")
      .fill("KOVAN_TO a2 Raporu değerlendir");
    await page.getByText("Yanıtı ekibe ver").click();
    await page.getByText("Plana ekle", { exact: true }).click();
    await page.getByText("Onayla ve çalıştır").click();
    await page.getByLabel("Claude metni").waitFor();
    assert.ok(
      (await page.getByLabel("Claude metni").inputValue()).includes("Bitti"),
    );
    await page.getByLabel("Claude yanıtı").fill("Rapor hazır");
    await page.getByText("Yanıtı ekibe ver").click();
    await page
      .locator("article .block")
      .first()
      .getByText("Tamamlandı")
      .waitFor();
    await page.keyboard.press("Escape");
    await page.getByTitle("Ekip akışı").click();
    await page.getByText("Rapor hazır", { exact: true }).waitFor();
    await page.keyboard.press("Escape");
    await page.locator(".composer select").selectOption("a0");
    await page.locator(".composer textarea").fill("AUTH_TEST");
    await page.getByText("Gönder", { exact: true }).click();
    await page.locator("article .error").first().waitFor();
    assert.match(
      await page.locator("article .error").first().innerText(),
      /Google hesabı/,
    );
    assert.doesNotMatch(
      fs.readFileSync(path.join(tmp, "workspace.json"), "utf8"),
      /plt=example/,
    );
    await page.getByLabel("Adım ajanı 1", { exact: true }).selectOption("a2");
    await page.getByText("Adımı tekrar dene", { exact: true }).click();
    await page
      .locator("article .block")
      .first()
      .getByText("Tamamlandı")
      .waitFor();
    const read = () =>
      page.evaluate(async () => (await window.kovan.call("init")).jobs[0]);
    assert.equal((await read()).steps[1].id, "a2");
    await page.keyboard.press("Escape");
    await page.locator(".composer textarea").fill("STOP_TEST");
    await page.getByText("Gönder", { exact: true }).click();
    await page.locator(".progress").getByText("Durdur").click();
    await page.getByText("Kullanıcı durdurdu").waitFor();
    assert.equal((await read()).status, "paused");
    await page.getByText("Görevi iptal et").click();
    assert.equal((await read()).status, "cancelled");
    assert.deepEqual(errors, []);
    console.log("Auth recovery, reassignment, stop and cancel OK");
    const repo = path.join(tmp, "test repo");
    fs.mkdirSync(repo);
    const git = (...args) =>
      require("node:child_process").execFileSync("git", args, {
        cwd: repo,
        windowsHide: true,
        encoding: "utf8",
      });
    git("init", "-q", "-b", "main");
    fs.writeFileSync(path.join(repo, "sample.txt"), "base");
    git("add", "sample.txt");
    git(
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@localhost",
      "commit",
      "--no-gpg-sign",
      "-qm",
      "test",
    );
    fs.writeFileSync(path.join(repo, "sample.txt"), "local");
    await app.evaluate(({ dialog }, dir) => {
      dialog.showOpenDialogSync = () => [dir];
    }, repo);
    await page.evaluate(async () => {
      await window.kovan.call("folder");
      await window.kovan.call("start", {
        goal: "Isolated",
        target: "a1",
        isolate: true,
      });
    });
    const job = await read();
    assert.equal(job.status, "web");
    assert.ok(job.branch.startsWith("kovan/"));
    assert.equal(
      fs.readFileSync(path.join(job.cwd, "sample.txt"), "utf8"),
      "base",
    );
    assert.equal(
      fs.readFileSync(path.join(repo, "sample.txt"), "utf8"),
      "local",
    );
    await app.close();
    app = await launch();
    const reopened = await app.firstWindow();
    await reopened.getByLabel("Claude metni").waitFor({ timeout: 8000 });
    const restored = await reopened.evaluate(
      async () => (await window.kovan.call("init")).jobs[0],
    );
    assert.equal(restored.id, job.id);
    assert.equal(restored.status, "web");
    console.log("Git worktree isolation and restart OK");
    reopened.setDefaultTimeout(9000);
    reopened.on("pageerror", (e) => errors.push(e.message));
    const ipc = (op, v) =>
      reopened.evaluate(([o, v]) => window.kovan.call(o, v), [op, v]);
    await ipc("cancel");
    await reopened.keyboard.press("Escape");
    await reopened.getByTitle("Language").click();
    await reopened.getByTitle("Organization").click();
    await reopened.locator(".person").first().waitFor();
    await reopened.screenshot({ path: ".preview/map.png" });
    await reopened.locator(".person").first().click();
    assert.equal(await reopened.locator(".pane:visible").count(), 1);
    await reopened.getByTitle("Team settings").click();
    await reopened.getByText("Marketing", { exact: true }).click();
    await reopened.getByLabel("Fallback Ada").selectOption("a2");
    await reopened.getByText("Save", { exact: true }).click();
    await reopened.getByTitle("Chat").click();
    await reopened.getByLabel("Chat message").fill("RELAY_TEST");
    await reopened.locator("article input[type=checkbox]").check();
    await reopened
      .locator("article")
      .getByText("Send", { exact: true })
      .click();
    await reopened
      .locator("article")
      .getByText("RELAY_OK", { exact: true })
      .waitFor();
    await reopened.keyboard.press("Escape");
    await reopened.getByTitle("Usage").click();
    await reopened
      .getByText(/260 token/)
      .first()
      .waitFor();
    await reopened.keyboard.press("Escape");
    const waitIdle = async () => {
      for (let i = 0; i < 100; i++) {
        const s = await ipc("init");
        if (!s.active.length && s.jobs[0]?.status !== "running") return s;
        await new Promise((r) => setTimeout(r, 100));
      }
      throw Error("Timeout waiting for agents");
    };
    await ipc("start", { goal: "QUOTA_TEST", target: "a0" });
    const retry = (await waitIdle()).jobs[0].steps[1];
    assert.equal(retry.original, "a0");
    assert.equal(retry.id, "a2");
    assert.equal(retry.result, "Bitti");
    console.log(
      "Language, map, templates, live chat, usage, quota fallback OK",
    );
    await reopened.getByTitle("Parallel work").click();
    await reopened.getByLabel("Parallel Ada").fill("First task");
    await reopened.getByLabel("Parallel Nova").fill("Second task");
    await reopened.getByText(/Start in parallel/).click();
    await reopened.getByText("2 active", { exact: true }).waitFor();
    const batch = (await waitIdle()).batches;
    assert.equal(batch.length, 2);
    assert.notEqual(batch[0].cwd, batch[1].cwd);
    for (const b of batch) assert.equal(b.result, "BATCH_OK");
    assert.equal(fs.existsSync(path.join(repo, "a2.txt")), false);
    const id = batch[0].key,
      patch = await ipc("review", { id });
    assert.ok(patch.safe);
    assert.match(patch.patch, /parallel a2/);
    await assert.rejects(ipc("apply", { id, hash: patch.hash }), /temiz/);
    fs.writeFileSync(path.join(repo, "sample.txt"), "base");
    await assert.rejects(ipc("apply", { id, hash: "outdated" }), /incele/);
    await ipc("apply", { id, hash: patch.hash });
    assert.equal(
      fs.readFileSync(path.join(repo, "a2.txt"), "utf8").trim(),
      "parallel a2",
    );
    assert.equal(fs.existsSync(path.join(repo, "a0.txt")), false);
    assert.deepEqual(errors, []);
    console.log(
      "Parallel isolation, preview, conflict safeguards and apply OK",
    );
    console.log("Electron smoke OK");
  } finally {
    await app.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
