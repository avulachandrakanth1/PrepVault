/** Repeats a check until it returns true or the time is up. Errors count as "not yet". */
export async function waitUntil(description, check, { timeoutMs, intervalMs = 10_000 }) {
  const giveUpAt = Date.now() + timeoutMs;
  let lastProblem = 'no answer';
  while (Date.now() < giveUpAt) {
    try {
      if (await check()) {
        console.log(`OK: ${description}`);
        return;
      }
      lastProblem = 'not ready';
    } catch (error) {
      lastProblem = error.message;
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
  throw new Error(`Timed out: ${description} (${lastProblem})`);
}

export function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}
