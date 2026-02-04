import { describe, it, expect } from 'vitest';
import { formatJson } from '../../../src/formatters/json.js';

describe('formatJson', () => {
  it('should format object with pretty print by default', () => {
    const data = { name: 'test', value: 123 };
    const result = formatJson(data);
    expect(result).toBe(JSON.stringify(data, null, 2));
  });

  it('should format without pretty print when disabled', () => {
    const data = { name: 'test', value: 123 };
    const result = formatJson(data, { pretty: false });
    expect(result).toBe(JSON.stringify(data));
  });

  it('should use custom indent', () => {
    const data = { name: 'test' };
    const result = formatJson(data, { indent: 4 });
    expect(result).toBe(JSON.stringify(data, null, 4));
  });

  it('should handle arrays', () => {
    const data = [1, 2, 3];
    const result = formatJson(data);
    expect(result).toBe(JSON.stringify(data, null, 2));
  });

  it('should handle null', () => {
    const result = formatJson(null);
    expect(result).toBe('null');
  });

  it('should handle nested objects', () => {
    const data = {
      level1: {
        level2: {
          value: 'deep',
        },
      },
    };
    const result = formatJson(data);
    expect(JSON.parse(result)).toEqual(data);
  });
});
