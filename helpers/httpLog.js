import { execFileSync } from "node:child_process";
import { homedir } from "node:os";

const adb = `${homedir()}/Library/Android/sdk/platform-tools/adb`;
const device = "R58Y6149GBY";
const host = "foraidentityserver.test.app.fora.ua";

const linePattern = /^\s*(\d+(?:\.\d+)?)\s+\d+\s+\d+\s+[VDIWEF]\s+OkHttp\s*:\s?(.*)$/;

export function markHttpLog() {
  try {
    const raw = execFileSync(adb, ["-s", device, "shell", "date", "+%s%3N"], { encoding: "utf8" }).trim();
    const value = Number(raw);
    if (!Number.isFinite(value)) return 0;
    return value < 1e12 ? value * 1000 : value;
  } catch {
    return 0;
  }
}

export function takeHttpLog(sinceMs) {
  let dump = "";
  try {
    dump = execFileSync(adb, ["-s", device, "logcat", "-d", "-v", "epoch", "-s", "OkHttp:I"], {
      encoding: "utf8",
      maxBuffer: 8 * 1024 * 1024,
    });
  } catch {
    return [];
  }
  return parseHttpLog(dump, sinceMs);
}

function parseHttpLog(dump, sinceMs) {
  const calls = [];
  let current = null;
  let phase = "";

  for (const line of dump.split("\n")) {
    const parsed = line.match(linePattern);
    if (!parsed) continue;
    const timeMs = Math.round(Number(parsed[1]) * 1000);
    if (timeMs < sinceMs) continue;
    const message = parsed[2];

    if (message.startsWith("--> END")) {
      if (current) phase = "wait";
      continue;
    }
    if (message.startsWith("<-- END")) {
      current = null;
      phase = "";
      continue;
    }

    const start = message.match(/^-->\s+(\S+)\s+(\S+)/);
    if (start) {
      current = null;
      phase = "";
      if (start[2].includes(host)) {
        current = {
          method: start[1],
          url: start[2],
          status: null,
          durationMs: null,
          body: "",
          response: "",
        };
        calls.push(current);
        phase = "request";
      }
      continue;
    }

    if (!current) continue;

    const failed = message.match(/^<-- HTTP FAILED:\s+(.*)$/);
    if (failed) {
      current.status = "FAILED";
      current.response = failed[1];
      phase = "";
      continue;
    }

    const response = message.match(/^<--\s+(\d+)\s+(\S+)\s+\((\d+)ms\)/);
    if (response && response[2].includes(host)) {
      current.status = Number(response[1]);
      current.durationMs = Number(response[3]);
      phase = "response";
      continue;
    }

    if (phase === "request" && message && !message.includes(": ")) {
      current.body = current.body ? `${current.body}\n${message}` : message;
    }
    if (phase === "response" && message && !/^[\w-]+:\s/.test(message)) {
      current.response += message;
    }
  }

  return calls.map((call) => ({
    ...call,
    response: redactTokens(call.response),
  }));
}

function redactTokens(text) {
  return text.replace(/"(access_token|refresh_token)"\s*:\s*"[^"]*"/g, '"$1":"…"');
}
