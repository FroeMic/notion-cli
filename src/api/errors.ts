export interface NotionErrorBody {
  object: 'error';
  status: number;
  code: string;
  message: string;
  request_id?: string;
}

export class NotionApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly requestId?: string;

  constructor(status: number, code: string, message: string, requestId?: string) {
    super(message);
    this.name = 'NotionApiError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      status: this.status,
      code: this.code,
      message: this.message,
      requestId: this.requestId,
    };
  }
}

export class RateLimitError extends NotionApiError {
  public readonly retryAfter?: number;

  constructor(message: string, requestId?: string, retryAfter?: number) {
    super(429, 'rate_limited', message, requestId);
    this.name = 'RateLimitError';
    this.retryAfter = retryAfter;
  }
}

export class NotFoundError extends NotionApiError {
  constructor(message: string, requestId?: string) {
    super(404, 'object_not_found', message, requestId);
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends NotionApiError {
  constructor(message: string, code: string = 'validation_error', requestId?: string) {
    super(400, code, message, requestId);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends NotionApiError {
  constructor(message: string, requestId?: string) {
    super(401, 'unauthorized', message, requestId);
    this.name = 'AuthenticationError';
  }
}

export class PermissionError extends NotionApiError {
  constructor(message: string, requestId?: string) {
    super(403, 'restricted_resource', message, requestId);
    this.name = 'PermissionError';
  }
}

export class ConflictError extends NotionApiError {
  constructor(message: string, requestId?: string) {
    super(409, 'conflict_error', message, requestId);
    this.name = 'ConflictError';
  }
}

export class InternalError extends NotionApiError {
  constructor(message: string, requestId?: string) {
    super(500, 'internal_server_error', message, requestId);
    this.name = 'InternalError';
  }
}

export class ServiceUnavailableError extends NotionApiError {
  constructor(message: string, requestId?: string) {
    super(503, 'service_unavailable', message, requestId);
    this.name = 'ServiceUnavailableError';
  }
}

export class GatewayTimeoutError extends NotionApiError {
  constructor(message: string, requestId?: string) {
    super(504, 'gateway_timeout', message, requestId);
    this.name = 'GatewayTimeoutError';
  }
}

export function parseApiError(
  status: number,
  data: unknown,
  retryAfter?: number
): NotionApiError {
  const body = data as Partial<NotionErrorBody> | undefined;
  const code = body?.code ?? 'unknown_error';
  const message = body?.message ?? `Request failed with status ${status}`;
  const requestId = body?.request_id;

  switch (status) {
    case 400:
      return new ValidationError(message, code, requestId);
    case 401:
      return new AuthenticationError(
        message || 'Invalid API key. Check your NOTION_API_KEY.',
        requestId
      );
    case 403:
      return new PermissionError(
        message ||
          'Access denied. Ensure your integration has access to this resource.',
        requestId
      );
    case 404:
      return new NotFoundError(
        message || 'Resource not found. Check the ID and try again.',
        requestId
      );
    case 409:
      return new ConflictError(
        message || 'Conflict occurred. The resource may have been modified.',
        requestId
      );
    case 429:
      return new RateLimitError(
        message || 'Rate limit exceeded. Please wait before retrying.',
        requestId,
        retryAfter
      );
    case 500:
      return new InternalError(
        message || 'Notion encountered an internal error. Please try again later.',
        requestId
      );
    case 503:
      return new ServiceUnavailableError(
        message || 'Notion is temporarily unavailable. Please try again later.',
        requestId
      );
    case 504:
      return new GatewayTimeoutError(
        message || 'Request timed out. Please try again later.',
        requestId
      );
    default:
      return new NotionApiError(status, code, message, requestId);
  }
}

export function isRetryableError(error: unknown): boolean {
  if (error instanceof RateLimitError) {
    return true;
  }
  if (error instanceof InternalError) {
    return true;
  }
  if (error instanceof ServiceUnavailableError) {
    return true;
  }
  if (error instanceof GatewayTimeoutError) {
    return true;
  }
  return false;
}

export function formatErrorForCli(error: unknown): string {
  if (error instanceof NotionApiError) {
    let message = `Error: ${error.message}`;
    if (error.requestId) {
      message += `\nRequest ID: ${error.requestId}`;
    }
    if (error instanceof RateLimitError && error.retryAfter) {
      message += `\nRetry after: ${error.retryAfter} seconds`;
    }
    return message;
  }
  if (error instanceof Error) {
    return `Error: ${error.message}`;
  }
  return `Error: ${String(error)}`;
}
