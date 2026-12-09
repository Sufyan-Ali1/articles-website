import { performance } from "node:perf_hooks";

const target = new URL(process.argv[2] || "https://askandexplore.com/");
if (target.protocol !== "https:" || target.username || target.password)
  throw new Error("Use an HTTPS public website URL without credentials.");

console.log(
  "Measures HTTP wall time, not Worker CPU. Four requests span the 60s ISR refresh.",
);
for (const [index, delay] of [0, 1000, 65000, 1000].entries()) {
  if (delay) {
    console.log(`Waiting ${delay / 1000}s before request ${index + 1}...`);
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  const startedAt = performance.now();
  try {
    const response = await fetch(target, {
      headers: { Accept: "text/html" },
      signal: AbortSignal.timeout(20000),
      redirect: "manual",
    });
    const firstByteMs = Math.round(performance.now() - startedAt);
    await response.arrayBuffer();
    console.log(
      JSON.stringify({
        at: new Date().toISOString(),
        status: response.status,
        firstByteMs,
        totalMs: Math.round(performance.now() - startedAt),
        openNextCache: response.headers.get("x-opennext-cache"),
        nextCache: response.headers.get("x-nextjs-cache"),
        ray: response.headers.get("cf-ray"),
      }),
    );
  } catch (error) {
    console.log(
      JSON.stringify({
        at: new Date().toISOString(),
        elapsedMs: Math.round(performance.now() - startedAt),
        error: error.name,
        networkCode: error.cause?.code || null,
      }),
    );
    process.exitCode = 1;
  }
}
