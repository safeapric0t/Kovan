const { test } = require("node:test");
const assert = require("node:assert/strict");
const { newer, source, verify, install } = require("./updates.cjs");
const { fallback } = require("./workspace.cjs");
const { generateKeyPairSync, sign, createHash } = require("node:crypto");
const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const manifest = (bytes, version = "90.1.0") => {
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  return {
    sha256,
    version,
    signature: sign(
      null,
      Buffer.from(version + " " + sha256),
      privateKey,
    ).toString("base64"),
  };
};
test("Only opt-in fallback for quota errors", () => {
  const a = { id: "a1" },
    b = { id: "a2", cli: "codex" };
  assert.ok(!fallback([a, b], a, "HTTP 429"));
  a.fallback = b.id;
  for (const reason of [
    "quota exceeded",
    "usage limit",
    "HTTP 429",
    "RESOURCE_EXHAUSTED",
  ])
    assert.equal(fallback([a, b], a, reason), b);
  for (const reason of [
    "failed at line 429",
    "invalid login",
    "permission denied",
    "network error",
  ])
    assert.ok(!fallback([a, b], a, reason));
});
test("GitHub source restricted to owner and repository", () => {
  assert.equal(
    source("group/Kovan"),
    "https://github.com/group/Kovan/releases/latest/download/",
  );
  for (const n of ["https://test", "../fake", "a/b/c", "a/b?x=2"])
    assert.throws(() => source(n));
});
test("Reject old versions and invalid version strings", () => {
  assert.ok(newer("1.10.0", "1.9.5"));
  for (const n of ["1.0.0", "0.9.0", "../x", "2.1.0-beta"])
    assert.ok(!newer(n, "1.0.0"));
});
test("Reject manipulated release metadata", () => {
  const info = manifest("hello");
  verify(info, publicKey);
  assert.throws(() => verify({ ...info, version: "99.9.9" }, publicKey));
  assert.throws(() => verify({ ...info, sha256: "0".repeat(64) }, publicKey));
  assert.throws(() => verify(info));
});
test("Reject archive if checksum changes", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kovan-check-"));
  await assert.rejects(
    install(
      "test/kovan",
      dir,
      () => {},
      async (url) =>
        url.endsWith(".json")
          ? Response.json(manifest("hello"))
          : new Response("wrong"),
      publicKey,
    ),
    /SHA256/,
  );
});
test(
  "Install a signed local fixture without launching it",
  { skip: process.platform !== "win32" },
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kovan-release-"));
    const folder = "Kovan-90.1.0";
    fs.mkdirSync(path.join(dir, folder));
    fs.writeFileSync(path.join(dir, folder, "Kovan.exe"), "fixture");
    require("node:child_process").execFileSync(
      "tar.exe",
      ["-a", "-cf", "test.zip", folder],
      { cwd: dir, windowsHide: true },
    );
    const data = fs.readFileSync(path.join(dir, "test.zip"));
    const result = await install(
      "test/kovan",
      dir,
      () => {},
      async (url) =>
        url.endsWith(".json")
          ? Response.json(manifest(data))
          : new Response(data),
      publicKey,
    );
    assert.equal(fs.readFileSync(result.exe, "utf8"), "fixture");
  },
);
