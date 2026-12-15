const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const { execFileSync } = require("node:child_process");
const { createHash, randomUUID } = require("node:crypto");
function git(cwd, args, options = {}) {
  try {
    return execFileSync("git", args, {
      cwd,
      windowsHide: true,
      timeout: 30000,
      encoding: "utf8",
      maxBuffer: 8 * 1024 * 1024,
      stdio: ["pipe", "pipe", "pipe"],
      ...options,
    });
  } catch (e) {
    throw Error(String(e.stderr || e.message).slice(0, 600));
  }
}
function isolate(root) {
  if (git(root, ["rev-parse", "--show-prefix"]).trim())
    throw Error("Git deposunun kök klasörünü aç.");
  const id = randomUUID().slice(0, 12);
  const base = git(root, ["rev-parse", "HEAD"]).trim();
  const branch = "kovan/" + id;
  const cwd = path.join(path.dirname(root), "kovan-" + id);
  git(root, ["worktree", "add", "-b", branch, cwd, base]);
  return { cwd, branch, base };
}
function review(root, item) {
  const cwd = item?.cwd || root;
  if (!root || !cwd || !fs.existsSync(cwd)) throw Error("Çalışma klasörü yok");
  const base = item?.base || "HEAD";
  if (!/^(HEAD|[a-f0-9]{40,64})$/.test(base)) throw Error("Invalid base");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kovan-index-"));
  try {
    const env = { ...process.env, GIT_INDEX_FILE: path.join(tmp, "index") };
    git(cwd, ["read-tree", "HEAD"], { env });
    git(cwd, ["add", "--intent-to-add", "--", "."], { env });
    const args = [
      "diff",
      "--ita-invisible-in-index",
      "--no-ext-diff",
      "--no-textconv",
      "--no-color",
      base,
      "--",
      ".",
    ];
    const patch = git(cwd, args, { env });
    const stat = git(cwd, [...args.slice(0, 2), "--stat", ...args.slice(2)], {
      env,
    });
    const hash = createHash("sha256").update(patch).digest("hex");
    const safe =
      !!item?.base &&
      item.cwd !== root &&
      !patch.includes("\uFFFD") &&
      !/^Binary files |^Submodule |^(new file mode|new mode|old mode|deleted file mode) (120000|160000)/m.test(
        patch,
      ) &&
      patch.length > 0 &&
      patch.length < 350000 &&
      git(root, ["rev-parse", "--show-prefix"]).trim() === "";
    return {
      patch: patch.slice(0, 350000),
      stat,
      hash,
      safe,
      large: patch.length >= 350000,
    };
  } finally {
    for (const f of ["index", "index.lock"])
      fs.rmSync(path.join(tmp, f), { force: true });
    fs.rmdirSync(tmp);
  }
}
function apply(root, item, hash) {
  const r = review(root, item);
  if (!r.safe || r.hash !== hash)
    throw Error("Değişiklikler farklı. Yeniden incele.");
  if (git(root, ["status", "--porcelain"]).trim())
    throw Error("Ana klasör temiz olmalı. Önce kendi değişikliklerini kaydet.");
  if (git(root, ["rev-parse", "HEAD"]).trim() !== item.base)
    throw Error("HEAD değişti. Manuel inceleme gerekli.");
  git(root, ["apply", "--check", "-"], { input: r.patch });
  git(root, ["apply", "-"], { input: r.patch });
}
function quotaReason(text) {
  return /\b(rate[_ -]?limit(?:ed| exceeded)?|quota[_ -]?(exhausted|exceeded|depleted)|usage[_ -]?limit|resource_exhausted|too many requests|insufficient_quota|HTTP(?: error)?[: ]+429)\b/i.test(
    text,
  );
}
function fallback(team, a, text) {
  return (
    quotaReason(text) &&
    team.find((x) => x.id === a.fallback && x.id !== a.id && x.cli !== "web")
  );
}
module.exports = { isolate, review, apply, quotaReason, fallback };
