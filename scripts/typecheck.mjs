import { spawnSync } from "node:child_process";

const run = (command, args) => {
  return spawnSync(command, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
};

const tsgo = run("tsgo", ["--noEmit"]);
if (tsgo.status === 0) {
  process.exit(0);
}

console.warn("tsgo unavailable or failed. Falling back to tsc --noEmit.");
const tsc = run("tsc", ["--noEmit"]);
process.exit(tsc.status ?? 1);
