import Table from 'cli-table3';

export interface TableColumn {
  key: string;
  header: string;
  width?: number;
  formatter?: (value: unknown) => string;
}

export interface TableFormatterOptions {
  columns: TableColumn[];
  maxWidth?: number;
  truncate?: boolean;
}

function truncateString(str: string, maxLength: number): string {
  if (str.length <= maxLength) {
    return str;
  }
  return str.slice(0, maxLength - 3) + '...';
}

function getValue(obj: unknown, path: string): unknown {
  const keys = path.split('.');
  let current: unknown = obj;

  for (const key of keys) {
    if (current === null || current === undefined) {
      return undefined;
    }
    if (typeof current !== 'object') {
      return undefined;
    }
    current = (current as Record<string, unknown>)[key];
  }

  return current;
}

function defaultFormatter(value: unknown): string {
  if (value === null || value === undefined) {
    return '-';
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  if (typeof value === 'object') {
    if (Array.isArray(value)) {
      return value.length > 0 ? `[${value.length} items]` : '[]';
    }
    return JSON.stringify(value);
  }

  return String(value);
}

export function formatTable(
  data: unknown[],
  options: TableFormatterOptions
): string {
  const { columns, maxWidth, truncate = true } = options;

  const colWidths = columns.map((col) => col.width ?? null);
  const table = new Table({
    head: columns.map((col) => col.header),
    colWidths,
    wordWrap: !truncate,
    style: {
      head: ['cyan'],
      border: ['gray'],
    },
  });

  for (const item of data) {
    const row: string[] = [];

    for (const column of columns) {
      const rawValue = getValue(item, column.key);
      const formatter = column.formatter ?? defaultFormatter;
      let cellValue = formatter(rawValue);

      if (truncate && maxWidth && column.width) {
        cellValue = truncateString(cellValue, column.width - 2);
      }

      row.push(cellValue);
    }

    table.push(row);
  }

  return table.toString();
}

export function formatKeyValue(data: Record<string, unknown>): string {
  const table = new Table({
    style: {
      head: ['cyan'],
      border: ['gray'],
    },
  });

  for (const [key, value] of Object.entries(data)) {
    table.push({ [key]: defaultFormatter(value) });
  }

  return table.toString();
}
