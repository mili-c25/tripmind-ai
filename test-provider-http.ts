
import assert from "node:assert/strict";

import {
  ProviderError,
  classifyFetchError,
  classifyHttpStatus,
  createFetchProviderError,
  getElapsedMs,
  getHostFromUrl,
  isTimeoutError,
  logProviderError,
  providerErrorToResponse,
  sanitizeForLog,
  type ProviderErrorKind,
  type ProviderName,
} from "./src/app/lib/provider-http";

// This test file never touches the network. Any fetch is a bug.
const originalFetch = globalThis.fetch;

globalThis.fetch = (async () => {
  throw new Error("Unexpected network request in a unit test.");
}) as typeof fetch;

let passed = 0;

function test(name: string, run: () => void): void {
  run();
  passed++;
  console.log(`Passed: ${name}`);
}

function codedError(code: string, message = code): Error {
  return Object.assign(new Error(message), { code });
}

function fetchFailed(cause: unknown): TypeError {
  return new TypeError("fetch failed", { cause });
}

function makeError(
  overrides: Partial<{
    provider: ProviderName;
    kind: ProviderErrorKind;
    httpStatus: number;
    timedOut: boolean;
    detail: string;
    cause: unknown;
  }> = {}
): ProviderError {
  return new ProviderError({
    provider: overrides.provider ?? "photon",
    kind: overrides.kind ?? "network",
    host: "photon.komoot.io",
    elapsedMs: 12,
    publicMessage: "Test provider failure.",
    httpStatus: overrides.httpStatus,
    timedOut: overrides.timedOut,
    detail: overrides.detail,
    cause: overrides.cause,
  });
}

function captureLog(error: ProviderError): {
  line: string;
  entry: Record<string, unknown>;
} {
  const originalConsoleError = console.error;
  const calls: unknown[][] = [];

  console.error = (...args: unknown[]) => {
    calls.push(args);
  };

  try {
    logProviderError(error);
  } finally {
    console.error = originalConsoleError;
  }

  assert.equal(calls.length, 1, "exactly one log call expected");

  const line = calls[0].map(String).join(" ");
  const json = String(calls[0][1]);

  return {
    line,
    entry: JSON.parse(json) as Record<string, unknown>,
  };
}

// --------------------------------------------------
// 1. Timeout and network classification
// --------------------------------------------------

test("TimeoutError is classified as timeout", () => {
  const error = new DOMException("The operation timed out.", "TimeoutError");

  assert.equal(classifyFetchError(error), "timeout");
  assert.equal(isTimeoutError(error), true);
});

test("AbortError is classified as timeout", () => {
  const error = new DOMException("Aborted", "AbortError");

  assert.equal(classifyFetchError(error), "timeout");
});

test("Timeout name nested in a cause is classified as timeout", () => {
  const error = fetchFailed(
    new DOMException("The operation timed out.", "TimeoutError")
  );

  assert.equal(classifyFetchError(error), "timeout");
});

test("Undici and socket timeout codes are classified as timeout", () => {
  for (const code of [
    "UND_ERR_CONNECT_TIMEOUT",
    "UND_ERR_HEADERS_TIMEOUT",
    "UND_ERR_BODY_TIMEOUT",
    "ETIMEDOUT",
  ]) {
    assert.equal(
      classifyFetchError(fetchFailed(codedError(code))),
      "timeout",
      code
    );
  }
});

test("Connection failures are classified as network", () => {
  for (const code of [
    "ENOTFOUND",
    "ECONNREFUSED",
    "ENETUNREACH",
    "ECONNRESET",
    "CERT_HAS_EXPIRED",
    "ERR_TLS_CERT_ALTNAME_INVALID",
  ]) {
    assert.equal(
      classifyFetchError(fetchFailed(codedError(code))),
      "network",
      code
    );
  }
});

test("Unknown and non-object errors are classified as network", () => {
  assert.equal(classifyFetchError(new Error("boom")), "network");
  assert.equal(classifyFetchError("boom"), "network");
  assert.equal(classifyFetchError(undefined), "network");
  assert.equal(classifyFetchError(null), "network");
});

// --------------------------------------------------
// 2. Cause-code extraction
// --------------------------------------------------

test("Nested cause codes are extracted", () => {
  const error = makeError({
    cause: fetchFailed(
      Object.assign(new Error("outer"), {
        cause: codedError("ECONNRESET"),
      })
    ),
  });

  assert.deepEqual(error.causeCodes, ["ECONNRESET"]);
});

test("AggregateError codes (IPv4 and IPv6) are all extracted", () => {
  const aggregate = new AggregateError(
    [codedError("ENETUNREACH"), codedError("ETIMEDOUT")],
    "all attempts failed"
  );

  const error = makeError({ cause: fetchFailed(aggregate) });

  assert.deepEqual(
    [...error.causeCodes].sort(),
    ["ENETUNREACH", "ETIMEDOUT"]
  );

  // One timeout among several attempts makes the failure a timeout.
  assert.equal(classifyFetchError(fetchFailed(aggregate)), "timeout");
});

test("Duplicate cause codes are removed", () => {
  const aggregate = new AggregateError(
    [codedError("ECONNREFUSED"), codedError("ECONNREFUSED")],
    "refused"
  );

  const error = makeError({ cause: aggregate });

  assert.deepEqual(error.causeCodes, ["ECONNREFUSED"]);
});

test("Invalid or numeric error codes are ignored", () => {
  const error = makeError({
    cause: Object.assign(new Error("x"), {
      code: "not a code <script>",
      cause: new DOMException("t", "TimeoutError"), // numeric code 23
    }),
  });

  assert.deepEqual(error.causeCodes, []);
});

test("Circular cause chains do not loop forever", () => {
  const first: Error & { cause?: unknown } = new Error("first");
  const second: Error & { cause?: unknown } = new Error("second");

  first.cause = second;
  second.cause = first;

  const error = makeError({ cause: first });

  assert.deepEqual(error.causeCodes, []);
  assert.equal(classifyFetchError(first), "network");
});

test("The original error is preserved as cause", () => {
  const original = fetchFailed(codedError("ETIMEDOUT"));
  const error = makeError({ cause: original });

  assert.equal(error.cause, original);
});

// --------------------------------------------------
// 3. URL credential and query-string sanitisation
// --------------------------------------------------

test("URL credentials are removed", () => {
  const text = sanitizeForLog(
    "request to https://admin:hunter2@photon.komoot.io/api failed"
  );

  assert.ok(!text.includes("admin"), text);
  assert.ok(!text.includes("hunter2"), text);
  assert.ok(text.includes("https://photon.komoot.io"), text);
});

test("URL credentials containing @ and / are removed", () => {
  const text = sanitizeForLog(
    "https://user:p@ss/w0rd@photon.komoot.io/api/?q=Goa failed"
  );

  assert.ok(!text.includes("user"), text);
  assert.ok(!text.includes("p@ss"), text);
  assert.ok(!text.includes("w0rd"), text);
  assert.ok(!text.includes("Goa"), text);
  assert.ok(text.includes("photon.komoot.io"), text);
});

test("Credentials without a scheme are removed", () => {
  const text = sanitizeForLog(
    "user:secret@10.0.0.1 refused ECONNREFUSED"
  );

  assert.ok(!text.includes("secret"), text);
  assert.ok(!text.includes("user:"), text);
  assert.ok(text.includes("ECONNREFUSED"), text);
});

test("URL paths, query strings and fragments are removed", () => {
  const text = sanitizeForLog(
    "GET https://photon.komoot.io/api/search?q=Paris%2C+France&limit=10#frag ECONNRESET"
  );

  assert.ok(!text.includes("Paris"), text);
  assert.ok(!text.includes("limit"), text);
  assert.ok(!text.includes("frag"), text);
  assert.ok(!text.includes("/api"), text);
  assert.ok(text.includes("https://photon.komoot.io"), text);
  assert.ok(text.includes("ECONNRESET"), text);
});

test("Stray query-string fragments are removed", () => {
  const text = sanitizeForLog("bad ?foo=bar&baz=qux tail");

  assert.ok(!text.includes("foo"), text);
  assert.ok(!text.includes("baz"), text);
  assert.ok(text.includes("tail"), text);

  const ampersand = sanitizeForLog("retry &page=2&secret_id=77 done");

  assert.ok(!ampersand.includes("secret_id"), ampersand);
  assert.ok(!ampersand.includes("77"), ampersand);
});

test("Useful network text and error codes are kept", () => {
  assert.equal(
    sanitizeForLog("connect ETIMEDOUT 52.1.2.3:443"),
    "connect ETIMEDOUT 52.1.2.3:443"
  );

  for (const code of [
    "UND_ERR_CONNECT_TIMEOUT",
    "ERR_TLS_CERT_ALTNAME_INVALID",
    "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
  ]) {
    assert.equal(sanitizeForLog(code), code);
  }
});

test("ProviderError.causeMessage is sanitised, raw cause is kept", () => {
  const original = fetchFailed(
    Object.assign(
      new Error(
        "connect ETIMEDOUT 1.2.3.4:443 https://u:pw@x.io/p?q=secret"
      ),
      { code: "ETIMEDOUT" }
    )
  );

  const error = makeError({ cause: original });

  assert.ok(error.causeMessage?.includes("ETIMEDOUT"));
  assert.ok(!error.causeMessage?.includes("pw"));
  assert.ok(!error.causeMessage?.includes("secret"));
  assert.ok(!error.causeMessage?.includes("/p"));
  assert.equal(error.cause, original);
});

test("Log text is single-line and length-limited", () => {
  assert.equal(
    sanitizeForLog("line1\nline2\tinjected\r\nend"),
    "line1 line2 injected end"
  );

  const long = sanitizeForLog("ab cd ".repeat(200));

  assert.ok(long.length <= 200, String(long.length));
});

test("A secret near the length limit is never half-logged", () => {
  const text = sanitizeForLog(
    "a ".repeat(95) + "password=SUPERSECRETVALUE"
  );

  assert.ok(text.length <= 200);
  assert.ok(!text.includes("SUPER"), text);
});

// --------------------------------------------------
// 4. Bearer / Basic authorization sanitisation
// --------------------------------------------------

test("Bearer tokens are removed", () => {
  const token = "FAKE-TEST-TOKEN-abcdefghijklmnopqrstuvwxyz0123456789";
  const text = sanitizeForLog(`Authorization: Bearer ${token}`);

  assert.ok(!text.includes(token), text);
  assert.ok(!text.includes("FAKE-TEST-TOKEN"), text);

  const lower = sanitizeForLog("sent bearer abc.def.ghi to server");

  assert.ok(!lower.includes("abc.def.ghi"), lower);
});

test("Basic credentials are removed", () => {
  const text = sanitizeForLog("Authorization: Basic dXNlcjpwYXNzd29yZA==");

  assert.ok(!text.includes("dXNlcjpw"), text);
});

// --------------------------------------------------
// 5. Sensitive key-value sanitisation
// --------------------------------------------------

test("Sensitive key-value pairs are redacted", () => {
  const cases: Array<[string, string]> = [
    ["failed with api_key=SECRETVALUE1", "SECRETVALUE1"],
    ["failed with apikey: SECRETVALUE2", "SECRETVALUE2"],
    ["token: SECRETVALUE3 rejected", "SECRETVALUE3"],
    ["access_token=SECRETVALUE4", "SECRETVALUE4"],
    ["password=hunter2 given", "hunter2"],
    ["secret='my secret value'", "my secret value"],
    ['cookie="session-abc-123"', "session-abc-123"],
    ["sessionid=SECRETVALUE5", "SECRETVALUE5"],
    ["key=SECRETVALUE6", "SECRETVALUE6"],
  ];

  for (const [input, secret] of cases) {
    const text = sanitizeForLog(input);

    assert.ok(!text.includes(secret), `${input} -> ${text}`);
    assert.ok(text.includes("[redacted]"), `${input} -> ${text}`);
  }
});

test("Long opaque tokens are redacted", () => {
  const token = "A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8";
  const text = sanitizeForLog(`rejected ${token} again`);

  assert.ok(!text.includes(token), text);
  assert.ok(text.includes("[redacted]"), text);
});

test("Words that merely contain a key name are not redacted", () => {
  assert.equal(
    sanitizeForLog("monkey=banana"),
    "monkey=banana"
  );
});

test("The log line applies the same sanitisation to detail", () => {
  const { entry, line } = captureLog(
    makeError({ kind: "invalid_response", detail: "token=LOGSECRET9" })
  );

  assert.ok(!line.includes("LOGSECRET9"), line);
  assert.equal(entry.detail, "token=[redacted]");
});

// --------------------------------------------------
// 6. HTTP status classification
// --------------------------------------------------

test("HTTP statuses are classified for diagnostics", () => {
  assert.equal(classifyHttpStatus(401), "unauthorized");
  assert.equal(classifyHttpStatus(403), "forbidden");
  assert.equal(classifyHttpStatus(404), "not_found");
  assert.equal(classifyHttpStatus(429), "rate_limited");
  assert.equal(classifyHttpStatus(400), "client_error");
  assert.equal(classifyHttpStatus(422), "client_error");
  assert.equal(classifyHttpStatus(500), "server_error");
  assert.equal(classifyHttpStatus(503), "server_error");
  assert.equal(classifyHttpStatus(302), "other");
  assert.equal(classifyHttpStatus(200), "other");
});

test("HTTP errors keep kind and exact status internally", () => {
  for (const status of [401, 403, 404, 429, 500]) {
    const error = makeError({ kind: "http", httpStatus: status });
    const { entry } = captureLog(error);

    assert.equal(error.kind, "http");
    assert.equal(error.httpStatus, status);
    assert.equal(entry.kind, "http");
    assert.equal(entry.httpStatus, status);
    assert.equal(entry.httpClass, classifyHttpStatus(status));
  }
});

test("Non-HTTP errors log no httpClass", () => {
  const { entry } = captureLog(makeError({ kind: "invalid_response" }));

  assert.equal(entry.httpStatus, null);
  assert.equal(entry.httpClass, null);
});

// --------------------------------------------------
// 7. Generic API response mapping
// --------------------------------------------------

test("Timeout and runtime-timeout map to 504 provider_timeout", () => {
  for (const error of [
    makeError({ kind: "timeout" }),
    makeError({ kind: "runtime", timedOut: true }),
  ]) {
    const response = providerErrorToResponse(error);

    assert.equal(response.status, 504);
    assert.equal(response.body.status, "provider_timeout");
    assert.equal(response.body.success, false);
  }
});

test("Network, 429, 5xx and non-timeout runtime map to 503", () => {
  for (const error of [
    makeError({ kind: "network" }),
    makeError({ kind: "http", httpStatus: 429 }),
    makeError({ kind: "http", httpStatus: 500 }),
    makeError({ kind: "http", httpStatus: 503 }),
    makeError({ kind: "runtime", timedOut: false }),
  ]) {
    const response = providerErrorToResponse(error);

    assert.equal(response.status, 503, `${error.kind}`);
    assert.equal(response.body.status, "provider_unavailable");
  }
});

test("401, 403, 404 and invalid bodies map to 502", () => {
  for (const error of [
    makeError({ kind: "http", httpStatus: 401 }),
    makeError({ kind: "http", httpStatus: 403 }),
    makeError({ kind: "http", httpStatus: 404 }),
    makeError({ kind: "invalid_response" }),
  ]) {
    const response = providerErrorToResponse(error);

    assert.equal(response.status, 502, `${error.kind}`);
    assert.equal(
      response.body.status,
      "provider_invalid_response"
    );
  }
});

test("HTTP 4xx messages do not claim a malformed response", () => {
  const httpMessage = providerErrorToResponse(
    makeError({ kind: "http", httpStatus: 403 })
  ).body.message;

  const bodyMessage = providerErrorToResponse(
    makeError({ kind: "invalid_response" })
  ).body.message;

  assert.ok(!/unexpected response|malformed|invalid/i.test(httpMessage));
  assert.ok(/unexpected response/i.test(bodyMessage));
});

test("Response body has exactly success, status and message", () => {
  const response = providerErrorToResponse(makeError());

  assert.deepEqual(
    Object.keys(response.body).sort(),
    ["message", "status", "success"]
  );
});

// --------------------------------------------------
// 8. Provider identity stays out of public responses
// --------------------------------------------------

test("Provider identity is not in any public API response", () => {
  const kinds: Array<[ProviderErrorKind, number | undefined, boolean]> = [
    ["timeout", undefined, false],
    ["network", undefined, false],
    ["http", 403, false],
    ["http", 503, false],
    ["invalid_response", undefined, false],
    ["runtime", undefined, true],
    ["runtime", undefined, false],
  ];

  for (const provider of ["photon", "overpass"] as const) {
    for (const [kind, httpStatus, timedOut] of kinds) {
      const error = new ProviderError({
        provider,
        kind,
        host:
          provider === "photon"
            ? "photon.komoot.io"
            : "overpass-api.de",
        elapsedMs: 10,
        publicMessage: "Test provider failure.",
        httpStatus,
        timedOut,
        cause: codedError("ETIMEDOUT"),
      });

      const text = JSON.stringify(
        providerErrorToResponse(error)
      ).toLowerCase();

      for (const forbidden of [
        "photon",
        "overpass",
        "komoot",
        "overpass-api",
        ".de",
        "etimedout",
      ]) {
        assert.ok(
          !text.includes(forbidden),
          `${provider}/${kind} leaked "${forbidden}": ${text}`
        );
      }
    }
  }
});

test("Responses describe the failed step in plain language", () => {
  const photon = providerErrorToResponse(
    makeError({ provider: "photon", kind: "timeout" })
  );
  const overpass = providerErrorToResponse(
    makeError({ provider: "overpass", kind: "timeout" })
  );

  assert.ok(photon.body.message.includes("destination search"));
  assert.ok(overpass.body.message.includes("place discovery"));
});

test("Provider identity is preserved in structured logs", () => {
  const photonLog = captureLog(
    makeError({ provider: "photon", kind: "timeout" })
  );
  const overpassLog = captureLog(
    makeError({ provider: "overpass", kind: "timeout" })
  );

  assert.equal(photonLog.entry.provider, "photon");
  assert.equal(overpassLog.entry.provider, "overpass");
  assert.equal(photonLog.entry.kind, "timeout");
  assert.equal(photonLog.entry.host, "photon.komoot.io");
  assert.equal(photonLog.entry.elapsedMs, 12);
  assert.equal(photonLog.entry.publicStatus, "provider_timeout");
});

test("Log lines contain no query text, credentials or tokens", () => {
  const cause = fetchFailed(
    Object.assign(
      new Error(
        "connect ETIMEDOUT 1.2.3.4:443 https://bob:pw123@photon.komoot.io/api?q=SecretCity Bearer tok-abcdefghijklmnopqrstuvwxyz012345"
      ),
      { code: "ETIMEDOUT" }
    )
  );

  const { line, entry } = captureLog(
    makeError({ kind: "network", cause })
  );

  for (const secret of [
    "SecretCity",
    "pw123",
    "bob:",
    "tok-abc",
    "?q=",
  ]) {
    assert.ok(!line.includes(secret), `${secret} leaked: ${line}`);
  }

  assert.deepEqual(entry.causeCodes, ["ETIMEDOUT"]);
  assert.ok(String(entry.causeMessage).includes("ETIMEDOUT"));
});

// --------------------------------------------------
// 9. Helpers
// --------------------------------------------------

test("getHostFromUrl returns host and port without credentials", () => {
  assert.equal(
    getHostFromUrl("https://u:p@photon.komoot.io:8443/a?b=c"),
    "photon.komoot.io:8443"
  );
  assert.equal(getHostFromUrl("not a url"), "unknown");
});

test("createFetchProviderError wraps timeout and network errors", () => {
  const startedAt = performance.now();

  const timeout = createFetchProviderError({
    provider: "photon",
    url: "https://photon.komoot.io/api/?q=Goa",
    startedAt,
    error: new DOMException("timed out", "TimeoutError"),
    timeoutMessage: "Timed out.",
    networkMessage: "Network down.",
  });

  assert.equal(timeout.kind, "timeout");
  assert.equal(timeout.publicMessage, "Timed out.");
  assert.equal(timeout.message, "Timed out.");
  assert.equal(timeout.host, "photon.komoot.io");
  assert.ok(Number.isInteger(timeout.elapsedMs));
  assert.ok(timeout.elapsedMs >= 0);

  const original = fetchFailed(codedError("ENETUNREACH"));

  const network = createFetchProviderError({
    provider: "overpass",
    url: new URL("https://overpass-api.de/api/interpreter"),
    startedAt,
    error: original,
    timeoutMessage: "Timed out.",
    networkMessage: "Network down.",
  });

  assert.equal(network.kind, "network");
  assert.equal(network.publicMessage, "Network down.");
  assert.equal(network.cause, original);
  assert.deepEqual(network.causeCodes, ["ENETUNREACH"]);
});

test("getElapsedMs is a non-negative integer", () => {
  const elapsed = getElapsedMs(performance.now());

  assert.ok(Number.isInteger(elapsed));
  assert.ok(elapsed >= 0);
});

globalThis.fetch = originalFetch;

console.log(`\nAll ${passed} provider-http tests passed!`);
