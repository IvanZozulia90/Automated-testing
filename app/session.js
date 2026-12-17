import { remote } from "webdriverio";
import { appPackage } from "../data/credentials.js";

const requests = [];
let lastCommand = { method: "", endpoint: "", body: undefined };

export function drainRequests() {
  return requests.splice(0);
}


export async function openApp() {
  const driver = await remote({
    hostname: "127.0.0.1",
    port: 4723,
    logLevel: "error",
    capabilities: {
      platformName: "Android",
      "appium:automationName": "UiAutomator2",
      "appium:udid": "R58Y6149GBY",
      "appium:appPackage": appPackage,
      "appium:appActivity": "ua.fora.pdc.ui.main.MainActivity",
      "appium:noReset": false,
      "appium:autoGrantPermissions": true,
      "appium:newCommandTimeout": 180,
    },
  });
  driver.on("command", (command) => {
    lastCommand = command;
  });
  driver.on("request.performance", (event) => {
    const req = event.request ?? {};
    const url = lastCommand.endpoint || "";
    if (url.includes("/appium/")) return;
    requests.push({
      method: req.method || lastCommand.method || "",
      url,
      body: req.body ?? lastCommand.body,
      durationMs: Math.round(event.durationMillisecond || 0),
    });
  });
  return driver;
}

export async function closeApp(driver) {
  await driver.terminateApp(appPackage);
}

export async function reopenApp(driver) {
  await driver.activateApp(appPackage);
}