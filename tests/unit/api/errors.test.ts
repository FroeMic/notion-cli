import { describe, it, expect } from 'vitest';
import {
  NotionApiError,
  RateLimitError,
  NotFoundError,
  ValidationError,
  AuthenticationError,
  PermissionError,
  ConflictError,
  InternalError,
  ServiceUnavailableError,
  GatewayTimeoutError,
  parseApiError,
  isRetryableError,
  formatErrorForCli,
} from '../../../src/api/errors.js';

describe('errors', () => {
  describe('NotionApiError', () => {
    it('should create error with all properties', () => {
      const error = new NotionApiError(400, 'test_error', 'Test message', 'req-123');
      expect(error.status).toBe(400);
      expect(error.code).toBe('test_error');
      expect(error.message).toBe('Test message');
      expect(error.requestId).toBe('req-123');
      expect(error.name).toBe('NotionApiError');
    });

    it('should serialize to JSON', () => {
      const error = new NotionApiError(400, 'test_error', 'Test message', 'req-123');
      const json = error.toJSON();
      expect(json).toEqual({
        name: 'NotionApiError',
        status: 400,
        code: 'test_error',
        message: 'Test message',
        requestId: 'req-123',
      });
    });
  });

  describe('RateLimitError', () => {
    it('should include retryAfter', () => {
      const error = new RateLimitError('Rate limited', 'req-123', 60);
      expect(error.status).toBe(429);
      expect(error.code).toBe('rate_limited');
      expect(error.retryAfter).toBe(60);
      expect(error.name).toBe('RateLimitError');
    });
  });

  describe('parseApiError', () => {
    it('should parse 400 as ValidationError', () => {
      const error = parseApiError(400, {
        code: 'validation_error',
        message: 'Invalid property',
      });
      expect(error).toBeInstanceOf(ValidationError);
      expect(error.message).toBe('Invalid property');
    });

    it('should parse 401 as AuthenticationError', () => {
      const error = parseApiError(401, { code: 'unauthorized', message: 'Bad token' });
      expect(error).toBeInstanceOf(AuthenticationError);
    });

    it('should parse 403 as PermissionError', () => {
      const error = parseApiError(403, {
        code: 'restricted_resource',
        message: 'Access denied',
      });
      expect(error).toBeInstanceOf(PermissionError);
    });

    it('should parse 404 as NotFoundError', () => {
      const error = parseApiError(404, {
        code: 'object_not_found',
        message: 'Not found',
      });
      expect(error).toBeInstanceOf(NotFoundError);
    });

    it('should parse 409 as ConflictError', () => {
      const error = parseApiError(409, { code: 'conflict_error', message: 'Conflict' });
      expect(error).toBeInstanceOf(ConflictError);
    });

    it('should parse 429 as RateLimitError with retryAfter', () => {
      const error = parseApiError(429, { code: 'rate_limited', message: 'Slow down' }, 30);
      expect(error).toBeInstanceOf(RateLimitError);
      expect((error as RateLimitError).retryAfter).toBe(30);
    });

    it('should parse 500 as InternalError', () => {
      const error = parseApiError(500, {
        code: 'internal_server_error',
        message: 'Server error',
      });
      expect(error).toBeInstanceOf(InternalError);
    });

    it('should parse 503 as ServiceUnavailableError', () => {
      const error = parseApiError(503, {
        code: 'service_unavailable',
        message: 'Down',
      });
      expect(error).toBeInstanceOf(ServiceUnavailableError);
    });

    it('should parse 504 as GatewayTimeoutError', () => {
      const error = parseApiError(504, { code: 'gateway_timeout', message: 'Timeout' });
      expect(error).toBeInstanceOf(GatewayTimeoutError);
    });

    it('should handle unknown status codes', () => {
      const error = parseApiError(418, { code: 'teapot', message: "I'm a teapot" });
      expect(error).toBeInstanceOf(NotionApiError);
      expect(error.status).toBe(418);
    });

    it('should handle missing error body', () => {
      const error = parseApiError(500, undefined);
      expect(error).toBeInstanceOf(InternalError);
      expect(error.message).toContain('failed with status 500');
    });

    it('should extract request_id from response', () => {
      const error = parseApiError(400, {
        code: 'validation_error',
        message: 'Test',
        request_id: 'abc-123',
      });
      expect(error.requestId).toBe('abc-123');
    });
  });

  describe('isRetryableError', () => {
    it('should return true for RateLimitError', () => {
      expect(isRetryableError(new RateLimitError('Rate limited'))).toBe(true);
    });

    it('should return true for InternalError', () => {
      expect(isRetryableError(new InternalError('Server error'))).toBe(true);
    });

    it('should return true for ServiceUnavailableError', () => {
      expect(isRetryableError(new ServiceUnavailableError('Down'))).toBe(true);
    });

    it('should return true for GatewayTimeoutError', () => {
      expect(isRetryableError(new GatewayTimeoutError('Timeout'))).toBe(true);
    });

    it('should return false for ValidationError', () => {
      expect(isRetryableError(new ValidationError('Invalid'))).toBe(false);
    });

    it('should return false for NotFoundError', () => {
      expect(isRetryableError(new NotFoundError('Not found'))).toBe(false);
    });

    it('should return false for non-NotionApiError', () => {
      expect(isRetryableError(new Error('Generic error'))).toBe(false);
    });
  });

  describe('formatErrorForCli', () => {
    it('should format NotionApiError with request ID', () => {
      const error = new NotionApiError(400, 'test', 'Test error', 'req-123');
      const formatted = formatErrorForCli(error);
      expect(formatted).toContain('Test error');
      expect(formatted).toContain('req-123');
    });

    it('should format RateLimitError with retry info', () => {
      const error = new RateLimitError('Rate limited', 'req-123', 60);
      const formatted = formatErrorForCli(error);
      expect(formatted).toContain('Rate limited');
      expect(formatted).toContain('60 seconds');
    });

    it('should format regular Error', () => {
      const error = new Error('Generic error');
      const formatted = formatErrorForCli(error);
      expect(formatted).toBe('Error: Generic error');
    });

    it('should format non-Error values', () => {
      const formatted = formatErrorForCli('string error');
      expect(formatted).toBe('Error: string error');
    });
  });
});
