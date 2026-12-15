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
    'if(process.argv.includes("exec")){let text=require("fs").readFileSync(0,"utf8");console.log(JSON.stringify({type:"item.completed",item:{type:"agent_message",text:text.includes("Sadece planla")?JSON.stringify([{id:"a1",task:"Test A"},{id:"a2",task:"Test B"}]):"Bitti"}}))}else{console.log("PTY OK");process.stdin.resume()}',
  );
  const exe = process.argv[2];
  const app = await _electron.launch({
    executablePath: exe ? path.resolve(exe) : undefined,
    args: [...(exe ? [] : ["."]), "--user-data-dir=" + tmp],
    env: { ...process.env, PATH: tmp + path.delimiter + process.env.PATH },
    timeout: 15000,
  });
  try {
    const page = await app.firstWindow();
    page.setDefaultTimeout(6000);
    page.on("pageerror", console.error);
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
    console.log("Electron smoke OK");
  } finally {
    await app.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
