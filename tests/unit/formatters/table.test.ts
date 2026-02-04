import { describe, it, expect } from 'vitest';
import { formatTable, formatKeyValue, type TableColumn } from '../../../src/formatters/table.js';

describe('formatTable', () => {
  const columns: TableColumn[] = [
    { key: 'id', header: 'ID', width: 10 },
    { key: 'name', header: 'Name', width: 15 },
    { key: 'active', header: 'Active', width: 10 },
  ];

  it('should format array of objects as table', () => {
    const data = [
      { id: '1', name: 'Alice', active: true },
      { id: '2', name: 'Bob', active: false },
    ];
    const result = formatTable(data, { columns });
    expect(result).toContain('ID');
    expect(result).toContain('Name');
    expect(result).toContain('Alice');
    expect(result).toContain('Bob');
  });

  it('should handle nested keys', () => {
    const columnsWithNested: TableColumn[] = [
      { key: 'user.name', header: 'Name', width: 15 },
    ];
    const data = [{ user: { name: 'Alice' } }];
    const result = formatTable(data, { columns: columnsWithNested });
    expect(result).toContain('Alice');
  });

  it('should use custom formatter', () => {
    const columnsWithFormatter: TableColumn[] = [
      {
        key: 'value',
        header: 'Value',
        width: 15,
        formatter: (v) => `$${v}`,
      },
    ];
    const data = [{ value: 100 }];
    const result = formatTable(data, { columns: columnsWithFormatter });
    expect(result).toContain('$100');
  });

  it('should handle null values', () => {
    const data = [{ id: '1', name: null, active: true }];
    const result = formatTable(data, { columns });
    expect(result).toContain('-');
  });

  it('should handle arrays in values', () => {
    const columnsWithArray: TableColumn[] = [{ key: 'items', header: 'Items', width: 20 }];
    const data = [{ items: [1, 2, 3] }];
    const result = formatTable(data, { columns: columnsWithArray });
    expect(result).toContain('[3 items]');
  });

  it('should handle boolean values', () => {
    const data = [{ id: '1', name: 'Test', active: true }];
    const result = formatTable(data, { columns });
    expect(result).toContain('Yes');
  });
});

describe('formatKeyValue', () => {
  it('should format object as key-value pairs', () => {
    const data = { name: 'Test', value: 123 };
    const result = formatKeyValue(data);
    expect(result).toContain('name');
    expect(result).toContain('Test');
    expect(result).toContain('value');
    expect(result).toContain('123');
  });

  it('should handle null values', () => {
    const data = { name: null };
    const result = formatKeyValue(data);
    expect(result).toContain('-');
  });
});
