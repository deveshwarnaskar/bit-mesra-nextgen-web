import fs from "node:fs";
import { spawn } from "node:child_process";
import net from "node:net";

const variant = process.argv[2];
if (!["original", "new"].includes(variant)) throw new Error("Choose original or new.");
const port = variant === "new" ? 3501 : 3500;
const occupied = await new Promise(resolve => {
  const socket = net.connect({ host: "127.0.0.1", port });
  socket.once("connect", () => { socket.destroy(); resolve(true); });
  socket.once("error", () => resolve(false));
});
if (occupied) throw new Error("Port " + port + " is already in use.");
const out = fs.openSync("run-preview-" + variant + ".stdout.log", "a");
const err = fs.openSync("run-preview-" + variant + ".stderr.log", "a");
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--port", String(port)], {
  cwd: process.cwd(), detached: true, windowsHide: true,
  env: { ...process.env, BIT_PREVIEW_VARIANT: variant }, stdio: ["ignore", out, err],
});
child.unref(); fs.closeSync(out); fs.closeSync(err);
console.log(variant + ": http://localhost:" + port + " (process " + child.pid + ")");
