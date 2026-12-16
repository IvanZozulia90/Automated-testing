import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { appPackage } from "../data/credentials.js";

const adb = `${homedir()}/Library/Android/sdk/platform-tools/adb`;
const device = "R58Y6149GBY";

export function cameraIsOpen() {
  const dump = execFileSync(adb, ["-s", device, "shell", "dumpsys", "media.camera"], {
    encoding: "utf8",
  });
  const active = dump.split("Active Camera Clients:")[1]?.split("==")[0] ?? "";
  return active.includes(`Client Package Name: ${appPackage}`);
}