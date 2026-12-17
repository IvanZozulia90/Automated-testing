import { StrictSelectorError } from "webdriverio";

function ui(selector) {
  return `android=new UiSelector().${selector}`;
}





export async function waitText(driver, value) {
  const element = await driver.$(ui(`text("${value}")`), { strict: false });
  await element.waitForExist({ timeout: 25000 });
  return element;
}


export async function editText(driver) {
  const element = await driver.$(ui('className("android.widget.EditText")'));
  await element.waitForExist({ timeout: 20000 });
  return element;
}

export async function backButton(driver) {
  const element = await driver.$(ui('className("android.view.View").clickable(true)'), { strict: false });
  await element.waitForExist({ timeout: 20000 });
  return element;
}

export async function waitIcon(driver, value) {
  const element = await driver.$(ui(`className("android.widget.ImageView").description("${value}")`));
  await element.waitForExist({ timeout: 20000 });
  return element;
}

export async function lightButton(driver) {
  const element = await driver.$(ui('className("android.widget.Button").clickable(true)'));
  await element.waitForExist({ timeout: 20000 });
  return element;
}

export async function waitTextContains(driver, value) {
  const element = await driver.$(ui(`textContains("${value}")`), { strict: false });
  await element.waitForExist({ timeout: 260000 });
  return element;
}