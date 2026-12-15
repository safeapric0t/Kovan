const fs = require("node:fs"),
  path = require("node:path"),
  crypto = require("node:crypto");
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const { pipeline } = require("node:stream/promises");
const version = require("./package.json").version;
const keyPath = path.join(__dirname, "release.pub");
const privatePath = path.join(
  require("node:os").homedir(),
  ".kovan-release",
  "signing.pem",
);
function newer(a, b) {
  if (!/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(a)) return false;
  const parts = a.split(".").map(Number),
    old = b.split(".").map(Number);
  const i = parts.findIndex((n, i) => n !== old[i]);
  return i >= 0 && parts[i] > old[i];
}
function verify(manifest, pub = fs.readFileSync(keyPath)) {
  const { version: v, sha256, signature } = manifest;
  if (
    !/^[a-f0-9]{64}$/.test(sha256) ||
    !crypto.verify(
      null,
      Buffer.from(v + " " + sha256),
      pub,
      Buffer.from(signature, "base64"),
    )
  )
    throw Error("Invalid update signature");
}
function source(repo) {
  if (!/^[A-Za-z0-9_-]+\/[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(repo))
    throw Error("GitHub: owner/repo");
  return "https://github.com/" + repo + "/releases/latest/download/";
}
async function hash(file) {
  const h = crypto.createHash("sha256");
  for await (const data of fs.createReadStream(file)) h.update(data);
  return h.digest("hex");
}
async function get(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(240000) });
  if (!r.ok || !r.url.startsWith("https://"))
    throw Error("GitHub HTTP " + r.status);
  return r;
}
async function install(repo, dir, onProgress, fetchAsset = get, publicKey) {
  const base = source(repo);
  const info = await (await fetchAsset(base + "kovan-update.json")).json();
  verify(info, publicKey);
  if (!newer(info.version, version)) return null;
  onProgress(info.version);
  fs.mkdirSync(dir, { recursive: true });
  const target = fs.mkdtempSync(path.join(dir, "build-"));
  const file = path.join(target, "release.zip");
  const response = await fetchAsset(
    base + "Kovan-" + info.version + "-win-x64.zip",
  );
  let size = 0;
  await pipeline(
    response.body,
    async function* (chunks) {
      for await (const chunk of chunks) {
        size += chunk.length;
        if (size > 550000000) throw Error("Update too large");
        yield chunk;
      }
    },
    fs.createWriteStream(file, { flags: "wx" }),
  );
  if ((await hash(file)) !== info.sha256) throw Error("SHA256 mismatch");
  await promisify(execFile)(
    path.join(process.env.SystemRoot, "System32", "tar.exe"),
    ["-xf", file, "-C", target],
    { windowsHide: true, timeout: 120000 },
  );
  const exe = path.join(target, "Kovan-" + info.version, "Kovan.exe");
  if (!fs.existsSync(exe)) throw Error("Kovan.exe missing");
  fs.unlinkSync(file);
  return { exe, version: info.version };
}
async function sign() {
  if (process.argv[2] === "init") {
    if (fs.existsSync(keyPath)) throw Error("release.pub already exists");
    fs.mkdirSync(path.dirname(privatePath), { recursive: true, mode: 0o700 });
    const { privateKey, publicKey } = crypto.generateKeyPairSync("ed25519");
    fs.writeFileSync(
      privatePath,
      privateKey.export({ type: "pkcs8", format: "pem" }),
      { flag: "wx", mode: 0o600 },
    );
    fs.writeFileSync(
      keyPath,
      publicKey.export({ type: "spki", format: "pem" }),
      { flag: "wx" },
    );
    return;
  }
  const sha256 = await hash("release/Kovan-" + version + "-win-x64.zip");
  const signature = crypto
    .sign(
      null,
      Buffer.from(version + " " + sha256),
      fs.readFileSync(privatePath),
    )
    .toString("base64");
  const info = { version, sha256, signature };
  verify(info);
  fs.writeFileSync("release/kovan-update.json", JSON.stringify(info, null, 2));
}
if (require.main === module)
  sign().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
module.exports = { install, newer, source, verify, hash };
