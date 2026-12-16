const steps = [];

function failedFunction(error) {
  const frames = String(error.stack ?? "").split("\n");
  for (const frame of frames) {
    if (frame.includes("node:internal") || frame.includes("/node_modules/")) continue;
    if (frame.includes("/helpers/steps.js")) continue;
    const match = frame.match(/at (?:async )?([\w$.]+) /);
    const name = match?.[1]?.split(".").pop();
    if (name && name !== "step") return name;
  }
  return "";
}

export async function step(name, action) {
  try {
    const result = await action();
    steps.push({ name, status: "Passed" });
    return result;
  } catch (error) {
    steps.push({
      name,
      status: "Failed",
      fn: failedFunction(error),
    });
    throw error;
  }
}

export function drainSteps(){
    return steps.splice(0);
}