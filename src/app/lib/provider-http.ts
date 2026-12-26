
/**
 * Shared error handling for external geographic data providers
 * (Photon geocoding today, Overpass place discovery later).
 *
 * Goals:
 * - Preserve the original fetch error as `cause`.
 * - Classify failures as timeout / network / http / invalid_response / runtime.
 * - Keep provider identity in structured logs only. API responses use
 *   generic provider_* statuses.
 * - Never log query strings, URL credentials, headers or env values.
 *
 * NOTE: `ProviderError.cause` keeps the RAW original error so that no
 * diagnostic information is lost. Do not pass a ProviderError (or its
 * cause) straight to console.* - use `logProviderError`, which only logs
 * sanitised fields.
 */

export type ProviderName = "photon" | "overpass";

export type ProviderErrorKind =
  | "timeout"
  | "network"
  // The provider answered with a non-success HTTP status (401, 403, 404,
  // 429, 5xx ...). The status is always kept in `httpStatus`.
  | "http"
  // The provider answered 2xx but the body could not be used
  // (invalid JSON, unexpected structure). Never used for HTTP errors.
  | "invalid_response"
  | "runtime";

export type ProviderErrorDetails = {
  provider: ProviderName;
  kind: ProviderErrorKind;
  host: string;
  elapsedMs: number;
  // Message that is safe to show to a user or developer.
  publicMessage: string;
  httpStatus?: number;
  // Extra log-only context, for example "invalid_json" or
  // "boundary_mismatch". Sanitised before it is logged.
  detail?: string;
  // For kind "runtime": true when the provider reported a timeout.
  timedOut?: boolean;
  cause?: unknown;
};

export class ProviderError extends Error {
  readonly provider: ProviderName;
  readonly kind: ProviderErrorKind;
  readonly host: string;
  readonly elapsedMs: number;
  readonly publicMessage: string;
  readonly httpStatus?: number;
  readonly detail?: string;
  readonly timedOut: boolean;
  // Error codes found in the cause chain, for example
  // ["ETIMEDOUT", "ENETUNREACH"] when IPv4 and IPv6 both fail.
  // Only values that look like Node/OpenSSL error codes are kept.
  readonly causeCodes: string[];
  // Sanitised, length-limited text of the innermost cause. Safe to log.
  readonly causeMessage?: string;

  constructor(details: ProviderErrorDetails) {
    super(details.publicMessage, { cause: details.cause });

    this.name = "ProviderError";
    this.provider = details.provider;
    this.kind = details.kind;
    this.host = details.host;
    this.elapsedMs = details.elapsedMs;
    this.publicMessage = details.publicMessage;
    this.httpStatus = details.httpStatus;
    this.detail = details.detail;
    this.timedOut = details.timedOut ?? false;
    this.causeCodes = collectErrorCodes(details.cause);
    this.causeMessage = describeCause(details.cause);
  }
}

export function isProviderError(
  error: unknown
): error is ProviderError {
  return error instanceof ProviderError;
}

// ---------------------------------------------------------------------
// Log sanitisation
// ---------------------------------------------------------------------

const MAX_CAUSE_DEPTH = 5;
const MAX_LOG_TEXT_LENGTH = 200;

// Node / undici / OpenSSL error codes look like ETIMEDOUT,
// UND_ERR_CONNECT_TIMEOUT or ERR_TLS_CERT_ALTNAME_INVALID. Anything else
// in a `code` property is ignored so it cannot smuggle data into logs.
const ERROR_CODE_PATTERN = /^[A-Z][A-Z0-9_]{1,63}$/;

/**
 * Makes free text safe to write to logs.
 *
 * Removes or reduces, in this order:
 * 1. URL credentials (user:password@) - even when the password contains
 *    "/" or "@".
 * 2. URL paths, query strings and fragments (a URL is reduced to
 *    scheme://host).
 * 3. Bearer / Basic authorization values.
 * 4. Values of sensitive-looking keys (token, key, secret, password ...).
 * 5. Leftover query-string fragments (?a=b, &c=d).
 * 6. Long opaque tokens (32+ URL-safe characters, for example API keys).
 * 7. Control characters (prevents log-line injection).
 *
 * Network error codes (ETIMEDOUT ...) and IP:port text are kept.
 * The result is truncated AFTER sanitising, so a secret can never be cut
 * in half and slip through.
 */
export function sanitizeForLog(text: string): string {
  let result = text;

  // 1. scheme://<anything up to the last "@" in the token>@ -> scheme://
  result = result.replace(
    /\b([a-z][a-z0-9+.-]*:\/\/)[^\s]*@/gi,
    "$1"
  );

  // 2. scheme://host/path?query#fragment -> scheme://host
  result = result.replace(
    /\b([a-z][a-z0-9+.-]*:\/\/)([^\s/?#"'<>()]+)[^\s"'<>()]*/gi,
    "$1$2"
  );

  // Credentials without a scheme, for example "user:secret@host".
  result = result.replace(/[^\s/@:]+:[^\s/@]*@/g, "[redacted]@");

  // 3. Authorization schemes.
  result = result.replace(
    /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/gi,
    "$1 [redacted]"
  );

  // 4. Sensitive-looking key=value or key: value pairs.
  result = result.replace(
    /\b(api[_-]?key|access[_-]?token|authorization|auth|token|secret|password|passwd|pwd|signature|sig|session(?:[_-]?id)?|cookie|key)\b\s*[=:]\s*("[^"]*"|'[^']*'|[^\s,;&]+)/gi,
    "$1=[redacted]"
  );

  // 5. Leftover query-string fragments.
  result = result.replace(/\?[^\s"')]*/g, "?…");
  result = result.replace(/&[A-Za-z0-9_.-]+=[^\s&]*/g, "&…");

  // 6. Long opaque tokens such as API keys.
  result = result.replace(/\b[A-Za-z0-9_-]{32,}\b/g, "[redacted]");

  // 7. Control characters (including newlines and tabs).
  result = result.replace(/[\u0000-\u001f\u007f]+/g, " ");

  return result.trim().slice(0, MAX_LOG_TEXT_LENGTH);
}

// ---------------------------------------------------------------------
// Cause inspection
// ---------------------------------------------------------------------

const TIMEOUT_ERROR_NAMES = new Set(["TimeoutError", "AbortError"]);

// Node/undici codes that mean "the remote side did not answer in time".
const TIMEOUT_ERROR_CODES = new Set([
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_BODY_TIMEOUT",
  "ETIMEDOUT",
]);

function collectErrorCodes(
  error: unknown,
  depth = 0
): string[] {
  if (
    depth > MAX_CAUSE_DEPTH ||
    typeof error !== "object" ||
    error === null
  ) {
    return [];
  }

  const record = error as {
    code?: unknown;
    cause?: unknown;
    errors?: unknown;
  };

  const codes: string[] = [];

  // DOMException also has a numeric `code`, which is ignored here.
  if (
    typeof record.code === "string" &&
    ERROR_CODE_PATTERN.test(record.code)
  ) {
    codes.push(record.code);
  }

  codes.push(...collectErrorCodes(record.cause, depth + 1));

  // AggregateError holds one error per attempted address (IPv4/IPv6).
  if (Array.isArray(record.errors)) {
    for (const inner of record.errors) {
      codes.push(...collectErrorCodes(inner, depth + 1));
    }
  }

  return Array.from(new Set(codes));
}

function hasTimeoutName(error: unknown, depth = 0): boolean {
  if (
    depth > MAX_CAUSE_DEPTH ||
    typeof error !== "object" ||
    error === null
  ) {
    return false;
  }

  const record = error as { name?: unknown; cause?: unknown };

  if (
    typeof record.name === "string" &&
    TIMEOUT_ERROR_NAMES.has(record.name)
  ) {
    return true;
  }

  return hasTimeoutName(record.cause, depth + 1);
}

function describeCause(cause: unknown): string | undefined {
  if (cause === undefined || cause === null) {
    return undefined;
  }

  // Prefer the innermost cause message. For fetch failures this is the
  // useful part, for example "connect ETIMEDOUT 1.2.3.4:443".
  let current: unknown = cause;

  for (let depth = 0; depth < MAX_CAUSE_DEPTH; depth++) {
    const next = (current as { cause?: unknown } | null)?.cause;

    if (next === undefined || next === null) {
      break;
    }

    current = next;
  }

  const message =
    current instanceof Error
      ? current.message
      : typeof current === "string"
        ? current
        : undefined;

  if (!message) {
    return undefined;
  }

  const sanitized = sanitizeForLog(message);

  return sanitized || undefined;
}

export function isTimeoutError(error: unknown): boolean {
  return (
    hasTimeoutName(error) ||
    collectErrorCodes(error).some((code) =>
      TIMEOUT_ERROR_CODES.has(code)
    )
  );
}

/**
 * Classifies an error thrown by fetch() (or while reading its body).
 * Anything that is not a timeout is treated as a network failure.
 */
export function classifyFetchError(
  error: unknown
): "timeout" | "network" {
  return isTimeoutError(error) ? "timeout" : "network";
}

export function getHostFromUrl(url: string | URL): string {
  try {
    // URL.host contains hostname[:port] only - never credentials.
    return new URL(url).host;
  } catch {
    return "unknown";
  }
}

export function getElapsedMs(startedAt: number): number {
  return Math.max(0, Math.round(performance.now() - startedAt));
}

/**
 * Wraps an error thrown by fetch() into a ProviderError, keeping the
 * original error as `cause`.
 */
export function createFetchProviderError(options: {
  provider: ProviderName;
  url: string | URL;
  startedAt: number;
  error: unknown;
  timeoutMessage: string;
  networkMessage: string;
}): ProviderError {
  const kind = classifyFetchError(options.error);

  return new ProviderError({
    provider: options.provider,
    kind,
    host: getHostFromUrl(options.url),
    elapsedMs: getElapsedMs(options.startedAt),
    publicMessage:
      kind === "timeout"
        ? options.timeoutMessage
        : options.networkMessage,
    cause: options.error,
  });
}

// ---------------------------------------------------------------------
// HTTP diagnostics
// ---------------------------------------------------------------------

export type HttpStatusClass =
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "rate_limited"
  | "client_error"
  | "server_error"
  | "other";

/**
 * Internal diagnostic label for an HTTP status. Used in logs only, so
 * that 401/403/404/429 and other failures stay distinguishable from
 * each other and from malformed response bodies.
 */
export function classifyHttpStatus(status: number): HttpStatusClass {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 429) return "rate_limited";
  if (status >= 400 && status < 500) return "client_error";
  if (status >= 500 && status < 600) return "server_error";

  return "other";
}

// ---------------------------------------------------------------------
// API response mapping
// ---------------------------------------------------------------------

export type ProviderErrorStatus =
  | "provider_timeout"
  | "provider_unavailable"
  | "provider_invalid_response";

export type ProviderErrorResponse = {
  status: 503 | 504 | 502;
  body: {
    success: false;
    status: ProviderErrorStatus;
    message: string;
  };
};

// Plain-language name of the step that failed. The provider name itself
// is deliberately kept out of API responses.
const PROVIDER_STEP_LABEL: Record<ProviderName, string> = {
  photon: "destination search",
  overpass: "place discovery",
};

function getProviderErrorStatus(
  error: ProviderError
): ProviderErrorStatus {
  switch (error.kind) {
    case "timeout":
      return "provider_timeout";

    case "network":
      return "provider_unavailable";

    case "runtime":
      return error.timedOut
        ? "provider_timeout"
        : "provider_unavailable";

    case "http": {
      const status = error.httpStatus ?? 0;

      return status === 429 || status >= 500
        ? "provider_unavailable"
        : "provider_invalid_response";
    }

    case "invalid_response":
    default:
      return "provider_invalid_response";
  }
}

/**
 * Maps a ProviderError to a generic, provider-neutral API response:
 * 504 provider_timeout, 503 provider_unavailable,
 * 502 provider_invalid_response.
 *
 * Note: HTTP 4xx errors (other than 429) share the generic
 * provider_invalid_response status with malformed bodies, but they keep
 * kind "http" and their exact status internally (see logProviderError),
 * and their user message does not claim the response was malformed.
 */
export function providerErrorToResponse(
  error: ProviderError
): ProviderErrorResponse {
  const status = getProviderErrorStatus(error);
  const step = PROVIDER_STEP_LABEL[error.provider];

  switch (status) {
    case "provider_timeout":
      return {
        status: 504,
        body: {
          success: false,
          status,
          message: `The ${step} service took too long to respond. Please try again.`,
        },
      };

    case "provider_unavailable":
      return {
        status: 503,
        body: {
          success: false,
          status,
          message: `The ${step} service is temporarily unavailable. Please try again later.`,
        },
      };

    case "provider_invalid_response":
    default:
      return {
        status: 502,
        body: {
          success: false,
          status: "provider_invalid_response",
          message:
            error.kind === "http"
              ? `The ${step} service could not complete the request. Please try again later.`
              : `The ${step} service returned an unexpected response. Please try again later.`,
        },
      };
  }
}

// ---------------------------------------------------------------------
// Structured logging
// ---------------------------------------------------------------------

/**
 * Writes one structured log line for a provider failure.
 * Contains no query string, URL credentials, headers, request body or
 * env values. Provider identity appears here (and only here).
 */
export function logProviderError(error: ProviderError): void {
  const entry = {
    provider: error.provider,
    kind: error.kind,
    host: error.host,
    httpStatus: error.httpStatus ?? null,
    httpClass:
      error.kind === "http" && error.httpStatus !== undefined
        ? classifyHttpStatus(error.httpStatus)
        : null,
    publicStatus: getProviderErrorStatus(error),
    elapsedMs: error.elapsedMs,
    causeCodes: error.causeCodes,
    causeMessage: error.causeMessage ?? null,
    detail: error.detail ? sanitizeForLog(error.detail) : null,
  };

  console.error(
    "Provider request failed:",
    JSON.stringify(entry)
  );
}

// ---------------------------------------------------------------------
// Safe logging for unexpected errors
// ---------------------------------------------------------------------

const MAX_STACK_FRAMES = 5;

/**
 * Reduces any thrown value to a few sanitised, loggable fields.
 *
 * The raw error object is deliberately never returned or logged:
 * errors from SDKs and HTTP clients can carry request headers, URLs
 * with query strings, response bodies and other sensitive details.
 */
export function summarizeUnexpectedError(error: unknown): {
  name: string;
  message: string;
  code: string | null;
  status: number | null;
  frames: string[];
} {
  if (!(error instanceof Error)) {
    return {
      name: typeof error,
      message:
        typeof error === "string"
          ? sanitizeForLog(error)
          : "Non-error value was thrown.",
      code: null,
      status: null,
      frames: [],
    };
  }

  const rawStatus = (error as { status?: unknown }).status;

  const frames = (error.stack ?? "")
    .split("\n")
    .filter((line) => line.trim().startsWith("at "))
    .slice(0, MAX_STACK_FRAMES)
    .map((line) => sanitizeForLog(line));

  return {
    name: sanitizeForLog(error.name),
    message: sanitizeForLog(error.message),
    code: collectErrorCodes(error)[0] ?? null,
    status:
      typeof rawStatus === "number" &&
      Number.isInteger(rawStatus) &&
      rawStatus >= 100 &&
      rawStatus <= 599
        ? rawStatus
        : null,
    frames,
  };
}

/**
 * Logs an unexpected error without ever passing the raw error object
 * (or its `cause` chain) to console. A ProviderError is routed through
 * `logProviderError` so it keeps its structured, sanitised format.
 */
export function logUnexpectedError(
  label: string,
  error: unknown
): void {
  if (isProviderError(error)) {
    logProviderError(error);
    return;
  }

  console.error(
    label,
    JSON.stringify(summarizeUnexpectedError(error))
  );
}
