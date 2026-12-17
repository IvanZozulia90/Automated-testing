import { mkdir, writeFile } from "node:fs/promises";
import { cases } from "./tests/cases.js";
import { drainRequests } from "./app/session.js";
import { drainSteps } from "./helpers/steps.js";
import { markHttpLog, takeHttpLog } from "./helpers/httpLog.js";


const names = process.argv.slice(2);
const selected = names.length ? names : Object.keys(cases);
const results = [];
let driver;

function takenRequests(title) {
  return drainRequests().map((item) => ({ ...item, title }));
}


for (const name of selected) {
    const testCase = cases[name];
    if (!testCase) {
        results.push({
            name,
            title: name,
            status: "Failed",
            durationMs: 0,
            error: `Немає кейсу ${name}`,
            requests: takenRequests(name),
            steps: drainSteps(),
        })
        console.log(`Failed ${name}`);
        console.log(`Немає кейсу ${name}`);
        continue;
    }

    const started = Date.now();
    const httpSince = markHttpLog();

    try {
        const result = await testCase.run(driver);
        driver = result && result !== true ? result : undefined;
        results.push({
            name,
            title: testCase.title,
            status: "Passed",
            durationMs: Date.now() - started,
            requests: takenRequests(testCase.title),
            http: takeHttpLog(httpSince),
            steps: drainSteps(),
        });
        console.log(`Passed ${testCase.title}`)
    }catch (error) {
        results.push({
            name,
            title: testCase.title,
            status: "Failed",
            durationMs: Date.now() - started,
            error: error.message,
            request: error.url && error.opts
            ? {
                method: error.opts.method,
                url: String(error.url),
                body: error.opts.body,
            } : undefined,
            requests: takenRequests(testCase.title),
            http: takeHttpLog(httpSince),
            steps: drainSteps(),
        })
        console.log(`Failed ${testCase.title}`);
        console.log(error.message)
    }
}

await mkdir("report", { recursive: true });
await writeFile("report/results.json", JSON.stringify(results, null, 2));
await writeFile("report/index.html", reportHtml(results));

function reportHtml(rows) {
  const passed = rows.filter((row) => row.status === "Passed").length;
  const failed = rows.filter((row) => row.status === "Failed").length;
  const totalMs = rows.reduce((sum, row) => sum + row.durationMs, 0);
  const requests = rows.flatMap((row) => row.requests ?? []);
  const averageMs = requests.length
    ? Math.round(requests.reduce((sum, item) => sum + item.durationMs, 0) / requests.length)
    : null;
  const slowestMs = requests.length
    ? Math.max(...requests.map((item) => item.durationMs))
    : null;
  const slow = requests.filter((item) => item.durationMs > 3000);

  return `<!doctype html>
<meta charset="utf-8">
<title>Звіт</title>
<style>
  body { margin: 0; font-family: system-ui, sans-serif; background: #f7f7f5; color: #1c1c1c; }
  main { max-width: 880px; margin: 0 auto; padding: 24px 16px; }
  .stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px 12px; }
  .label { display: block; color: #5c5c58; font-size: 13px; }
  .value { font-size: 20px; font-weight: 500; }
  .ok { color: #0f6b3a; }
  .bad { color: #9d1c1c; }
  details.slow { grid-column: 1 / -1; }
  details.slow summary { cursor: pointer; list-style: none; max-width: 240px; }
  details.slow summary::-webkit-details-marker { display: none; }
  details.slow ul { grid-column: 1 / -1; list-style: none; margin: 0; padding: 0; }
  details.slow li { display: flex; gap: 12px; flex-wrap: wrap; padding: 6px 0; border-top: 1px solid #e4e4e0; font-size: 13px; }
  details.case { border-top: 1px solid #e4e4e0; margin-top: 8px; }
  details.case > summary { display: grid; grid-template-columns: 76px minmax(0, 1fr) auto; gap: 8px 12px; padding: 10px 0; cursor: pointer; }
  details.case > summary::-webkit-details-marker { display: none; }
  ol { list-style: none; margin: 0 0 8px; padding: 0 0 0 8px; }
  li.step { display: grid; grid-template-columns: 76px minmax(0, 1fr); gap: 4px 12px; padding: 6px 0; font-size: 13px; }
  .failed { background: #fdf6f6; margin: 0 -8px; padding: 8px; border-radius: 8px; }
  .error { grid-column: 1 / -1; color: #9d1c1c; margin: 0; }
  .skip { color: #5c5c58; }
  pre { white-space: pre-wrap; font-size: 12px; }
  @media (max-width: 640px) { .stats { grid-template-columns: 1fr 1fr; } }
</style>
<main>
  <section class="stats">
    <div><span class="label">Кейсів</span><span class="value">${rows.length}</span></div>
    <div><span class="label">Пройшло</span><span class="value ok">${passed}</span></div>
    <div><span class="label">Упало</span><span class="value bad">${failed}</span></div>
    <div><span class="label">Час прогону</span><span class="value">${formatMs(totalMs)}</span></div>
    <div><span class="label">Середній час запиту</span><span class="value">${averageMs === null ? "немає" : formatMs(averageMs)}</span></div>
    <details class="slow">
      <summary>
        <span class="label">Найдовший запит</span>
        <span class="value bad">${slowestMs === null ? "немає" : formatMs(slowestMs)}</span>
      </summary>
      ${slowList(slow)}
    </details>
  </section>
  ${rows.map(caseBlock).join("")}
</main>`;
}

function formatMs(value) {
  return `${Math.round(value).toLocaleString("uk-UA")} мс`;
}

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function slowList(items) {
  if (!items.length) {
    return "<p class=\"skip\">Запитів довше за 3 с немає.</p>";
  }
  return `<ul>${items.map((item) => `<li><span class="bad">${formatMs(item.durationMs)}</span> ${esc(item.method)} ${esc(item.url)} <span class="skip">${esc(item.title)}</span></li>`).join("")}</ul>`;
}

function caseBlock(row) {
  const open = row.status === "Failed" ? " open" : "";
  return `<details class="case"${open}>
    <summary>
      <span class="${row.status === "Passed" ? "ok" : "bad"}">${row.status === "Passed" ? "Пройшов" : "Упав"}</span>
      <span>${esc(row.title)}</span>
      <span class="skip">${formatMs(row.durationMs)}</span>
    </summary>
    ${stepsBlock(row)}
    ${httpBlock(row.http)}
    ${row.error && !row.steps?.some((step) => step.status === "Failed") ? `<p class="error">${esc(row.error)}</p>` : ""}
    ${requestBlock(row.request)}
  </details>`;
}

function stepsBlock(row) {
  if (!row.steps?.length) return "";
  return `<ol>${row.steps.map((step) => `<li class="step${step.status === "Failed" ? " failed" : ""}">
    <span class="${step.status === "Passed" ? "ok" : step.status === "Failed" ? "bad" : "skip"}">${esc(step.status === "Passed" ? "Пройшов" : step.status === "Failed" ? "Упав" : "Не дійшов")}</span>
    <span>${esc(step.name)}</span>
    ${step.status === "Failed" ? `<p class="error">Крок: ${esc(step.name)}<br>Функція: ${esc(step.fn || "невідома")}</p>` : ""}
  </li>`).join("")}</ol>`;
}

function httpBlock(items) {
  if (!items?.length) return "";
  return items.map((item) => {
    const failed = item.status == null || item.status === "FAILED" || item.status >= 400;
    return `<details>
      <summary>${esc(item.method)} ${esc(item.url)} <span class="${failed ? "bad" : "ok"}">${esc(item.status ?? "")}</span> <span class="skip">${item.durationMs == null ? "" : formatMs(item.durationMs)}</span></summary>
      ${item.body ? `<pre>${esc(item.body)}</pre>` : ""}
      ${item.response ? `<pre>${esc(prettyJson(item.response))}</pre>` : ""}
    </details>`;
  }).join("");
}

function prettyJson(value) {
  try {
    return JSON.stringify(JSON.parse(value), null, 2);
  } catch {
    return value;
  }
}

function requestBlock(request) {
  if (!request) return "";
  const body = request.body === undefined ? "" : typeof request.body === "string" ? request.body : JSON.stringify(request.body, null, 2);
  return `<details>
    <summary>Запит</summary>
    <p>${esc(request.method)} ${esc(request.url)}</p>
    ${body ? `<pre>${esc(body)}</pre>` : ""}
  </details>`;
}


