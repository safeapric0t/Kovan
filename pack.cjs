const fs = require("node:fs");
const path = require("node:path");
if (process.platform !== "win32") throw Error("Windows build only");
const dest = "release/Kovan-" + require("./package.json").version;
fs.cpSync("node_modules/electron/dist", dest, { recursive: true });
fs.renameSync(dest + "/electron.exe", dest + "/Kovan.exe");
const dir = dest + "/resources/app/";
fs.mkdirSync(dir, { recursive: true });
for (const f of [
  "dist",
  "package.json",
  "engine.cjs",
  "room.cjs",
  "workspace.cjs",
  "updates.cjs",
  "release.pub",
  "main.cjs",
  "preload.cjs",
  "node_modules/node-pty",
]) {
  fs.cpSync(f, dir + f, {
    recursive: true,
    filter: (p) => !p.endsWith(".pdb"),
  });
}
fs.copyFileSync("LICENSE", dir + "LICENSE");
fs.writeFileSync(
  dir + "THIRD_PARTY.txt",
  [
    "react",
    "react-dom",
    "scheduler",
    "@xterm/xterm",
    "@xterm/addon-fit",
    "lucide-react",
  ]
    .map(
      (x) =>
        x + "\n" + fs.readFileSync("node_modules/" + x + "/LICENSE", "utf8"),
    )
    .join("\n\n"),
);
console.log(path.resolve(dest, "Kovan.exe"));
