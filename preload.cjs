const { contextBridge, ipcRenderer: ipc } = require("electron");
contextBridge.exposeInMainWorld("kovan", {
  call: (op, v) => ipc.invoke("call", op, v),
  input: (id, s) => ipc.send("input", id, s),
  size: (id, c, r) => ipc.send("size", id, c, r),
  listen: (fn, output) => {
    ipc.on("state", (_, state) => fn(state));
    ipc.on("output", (_, id, s) => output(id, s));
  },
});
