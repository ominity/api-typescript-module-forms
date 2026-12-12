import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const { version } = JSON.parse(await fs.readFile(path.join(root, "package.json"), "utf8"));
if (!version || typeof version !== "string") {
  throw new Error("package.json version is missing or invalid");
}

const jsrPath = path.join(root, "jsr.json");
const jsr = JSON.parse(await fs.readFile(jsrPath, "utf8"));
jsr.version = version;
await fs.writeFile(jsrPath, JSON.stringify(jsr, null, 2) + "\n", "utf8");

console.log(`Synced version to ${version}`);
