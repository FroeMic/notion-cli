import { describe, it, expect } from 'vitest';
import {
  isValidUuid,
  normalizeUuid,
  parsePageId,
  validateJsonString,
  validatePositiveInteger,
  validateEnum,
} from '../../../src/utils/validation.js';

describe('validation', () => {
  describe('isValidUuid', () => {
    it('should return true for valid UUID with dashes', () => {
      expect(isValidUuid('12345678-1234-1234-1234-123456789abc')).toBe(true);
    });

    it('should return true for valid UUID without dashes', () => {
      expect(isValidUuid('123456781234123412341234567890ab')).toBe(true);
    });

    it('should return false for invalid UUID', () => {
      expect(isValidUuid('invalid-uuid')).toBe(false);
      expect(isValidUuid('')).toBe(false);
      expect(isValidUuid('12345678')).toBe(false);
    });
  });

  describe('normalizeUuid', () => {
    it('should normalize UUID without dashes', () => {
      const result = normalizeUuid('123456781234123412341234567890ab');
      expect(result).toBe('12345678-1234-1234-1234-1234567890ab');
    });

    it('should normalize UUID with dashes', () => {
      const result = normalizeUuid('12345678-1234-1234-1234-1234567890ab');
      expect(result).toBe('12345678-1234-1234-1234-1234567890ab');
    });

    it('should throw for invalid UUID', () => {
      expect(() => normalizeUuid('invalid')).toThrow('Invalid UUID format');
    });
  });

  describe('parsePageId', () => {
    it('should parse UUID directly', () => {
      const result = parsePageId('12345678-1234-1234-1234-1234567890ab');
      expect(result).toBe('12345678-1234-1234-1234-1234567890ab');
    });

    it('should extract UUID from Notion URL', () => {
      const result = parsePageId(
        'https://www.notion.so/My-Page-123456781234123412341234567890ab'
      );
      expect(result).toBe('12345678-1234-1234-1234-1234567890ab');
    });

    it('should extract UUID from Notion URL with query params', () => {
      const result = parsePageId(
        'https://www.notion.so/workspace/123456781234123412341234567890ab?v=abc'
      );
      expect(result).toBe('12345678-1234-1234-1234-1234567890ab');
    });

    it('should throw for invalid input', () => {
      expect(() => parsePageId('invalid')).toThrow('Invalid page ID or URL');
    });
  });

  describe('validateJsonString', () => {
    it('should parse valid JSON', () => {
      const result = validateJsonString('{"key": "value"}', 'test');
      expect(result).toEqual({ key: 'value' });
    });

    it('should parse JSON array', () => {
      const result = validateJsonString('[1, 2, 3]', 'test');
      expect(result).toEqual([1, 2, 3]);
    });

    it('should throw for invalid JSON', () => {
      expect(() => validateJsonString('invalid', 'test')).toThrow('Invalid JSON');
    });
  });

  describe('validatePositiveInteger', () => {
    it('should parse positive integer', () => {
      expect(validatePositiveInteger('10', 'test')).toBe(10);
      expect(validatePositiveInteger('1', 'test')).toBe(1);
    });

    it('should throw for zero', () => {
      expect(() => validatePositiveInteger('0', 'test')).toThrow(
        'must be a positive integer'
      );
    });

    it('should throw for negative', () => {
      expect(() => validatePositiveInteger('-1', 'test')).toThrow(
        'must be a positive integer'
      );
    });

    it('should throw for non-number', () => {
      expect(() => validatePositiveInteger('abc', 'test')).toThrow(
        'must be a positive integer'
      );
    });

    it('should respect max value', () => {
      expect(validatePositiveInteger('100', 'test', 100)).toBe(100);
      expect(() => validatePositiveInteger('101', 'test', 100)).toThrow(
        'must be at most 100'
      );
    });
  });

  describe('validateEnum', () => {
    const allowedValues = ['a', 'b', 'c'] as const;

    it('should accept valid value', () => {
      expect(validateEnum('a', allowedValues, 'test')).toBe('a');
      expect(validateEnum('b', allowedValues, 'test')).toBe('b');
    });

    it('should throw for invalid value', () => {
      expect(() => validateEnum('d', allowedValues, 'test')).toThrow(
        'must be one of: a, b, c'
      );
    });
  });
});
