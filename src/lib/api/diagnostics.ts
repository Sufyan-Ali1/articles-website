import "server-only";

// Do not log arbitrary messages/stacks: fetch errors can contain URLs or secrets.
export function reportApiFailure(
  operation: string,
  stage: string,
  startedAt: number,
  error: unknown,
  status?: number,
) {
  const kind =
    error instanceof Error &&
    [
      "AbortError",
      "TimeoutError",
      "SyntaxError",
      "TypeError",
      "ApiError",
    ].includes(error.name)
      ? error.name
      : "Error";
  console.error("publication_api_failure", {
    operation: operation.split(/[/?]/, 1)[0],
    stage,
    kind,
    status,
    elapsedMs: Date.now() - startedAt,
  });
}
