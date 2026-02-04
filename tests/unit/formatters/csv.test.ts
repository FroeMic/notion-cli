import { describe, it, expect } from 'vitest';
import { formatCsv } from '../../../src/formatters/csv.js';

describe('formatCsv', () => {
  it('should format array of objects as CSV', () => {
    const data = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 },
    ];
    const result = formatCsv(data);
    expect(result).toContain('name');
    expect(result).toContain('age');
    expect(result).toContain('Alice');
    expect(result).toContain('Bob');
    expect(result).toContain('30');
    expect(result).toContain('25');
  });

  it('should handle empty array', () => {
    const result = formatCsv([]);
    expect(result).toBe('');
  });

  it('should use specified columns', () => {
    const data = [
      { name: 'Alice', age: 30, city: 'NYC' },
    ];
    const result = formatCsv(data, { columns: ['name', 'city'] });
    expect(result).toContain('name');
    expect(result).toContain('city');
    expect(result).not.toContain('age');
  });

  it('should handle nested objects by flattening', () => {
    const data = [
      { user: { name: 'Alice', email: 'alice@test.com' } },
    ];
    const result = formatCsv(data);
    expect(result).toContain('user.name');
    expect(result).toContain('user.email');
    expect(result).toContain('Alice');
  });

  it('should handle arrays in values', () => {
    const data = [
      { name: 'Test', tags: ['a', 'b', 'c'] },
    ];
    const result = formatCsv(data);
    expect(result).toContain('a; b; c');
  });

  it('should handle null values', () => {
    const data = [
      { name: 'Test', value: null },
    ];
    const result = formatCsv(data);
    expect(result).toContain('Test');
  });

  it('should omit header when specified', () => {
    const data = [{ name: 'Alice' }];
    const result = formatCsv(data, { header: false });
    expect(result.trim()).toBe('Alice');
  });

  it('should use custom delimiter', () => {
    const data = [{ name: 'Alice', age: 30 }];
    const result = formatCsv(data, { delimiter: ';' });
    expect(result).toContain(';');
  });
});
