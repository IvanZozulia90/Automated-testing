import { execFileSync } from "node:child_process";
import { homedir } from "node:os";

const adb = `${homedir()}/Library/Android/sdk/platform-tools/adb`;
const device = "R58Y6149GBY";

function adbShell(args) {
  return execFileSync(adb, ["-s", device, ...args], { encoding: "utf8" });
}

function role(className, clickable) {
  const short = className.split(".").pop();
  if (short === "EditText") return "поле";
  if (short === "CheckBox") return "чекбокс";
  if (short === "Switch" || short === "SwitchCompat") return "перемикач";
  if (short === "RadioButton") return "радіокнопка";
  if (short === "ImageView" || short === "ImageButton") return "іконка";
  if (short === "Button" || clickable) return "кнопка";
  return "текст";
}

const focus = adbShell(["shell", "dumpsys", "window"]);
const current = focus.split("\n").find((line) => line.includes("mCurrentFocus"));
console.log((current || "екран: невідомо").trim());

adbShell(["shell", "uiautomator", "dump", "/sdcard/ui.xml"]);
const xml = adbShell(["shell", "cat", "/sdcard/ui.xml"]);
const seen = new Set();
const clickableStack = [false];

for (const tag of xml.match(/<node\b[^>]*\/>|<node\b[^>]*>|<\/node>/g) || []) {
  if (tag === "</node>") {
    clickableStack.pop();
    continue;
  }
  const attr = (name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1] || "";
  const ownClickable = attr("clickable") === "true";
  const clickable = ownClickable || clickableStack.at(-1);
  if (!tag.endsWith("/>")) clickableStack.push(clickable);

  const text = attr("text");
  const desc = attr("content-desc");
  const className = attr("class");
  const bounds = attr("bounds");
  const short = className.split(".").pop();
  const label = text || desc;
  const keep = label || ownClickable || ["EditText", "CheckBox", "Switch", "SwitchCompat", "RadioButton"].includes(short);
  if (!keep) continue;
  const kind = role(className, clickable);
  const shown = label || `без назви ${bounds}`;
  const row = `${kind}\t${className}\t${shown}`;
  if (seen.has(row)) continue;
  seen.add(row);
  console.log(`${kind.padEnd(12)} ${className.padEnd(32)} ${shown}`);
}
