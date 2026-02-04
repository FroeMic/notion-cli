import { stringify } from 'csv-stringify/sync';

export interface CsvFormatterOptions {
  columns?: string[];
  header?: boolean;
  delimiter?: string;
}

function flattenObject(
  obj: unknown,
  prefix = '',
  result: Record<string, string> = {}
): Record<string, string> {
  if (obj === null || obj === undefined) {
    if (prefix) {
      result[prefix] = '';
    }
    return result;
  }

  if (typeof obj !== 'object') {
    if (prefix) {
      result[prefix] = String(obj);
    }
    return result;
  }

  if (Array.isArray(obj)) {
    if (prefix) {
      result[prefix] = obj.map((item) => {
        if (typeof item === 'object' && item !== null) {
          return JSON.stringify(item);
        }
        return String(item);
      }).join('; ');
    }
    return result;
  }

  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    const newKey = prefix ? `${prefix}.${key}` : key;
    flattenObject(value, newKey, result);
  }

  return result;
}

export function formatCsv(data: unknown[], options: CsvFormatterOptions = {}): string {
  const { header = true, delimiter = ',' } = options;

  if (data.length === 0) {
    return '';
  }

  const flattenedData = data.map((item) => flattenObject(item));

  let columns = options.columns;
  if (!columns) {
    const allKeys = new Set<string>();
    for (const item of flattenedData) {
      for (const key of Object.keys(item)) {
        allKeys.add(key);
      }
    }
    columns = Array.from(allKeys).sort();
  }

  const rows = flattenedData.map((item) => {
    const row: Record<string, string> = {};
    for (const col of columns!) {
      row[col] = item[col] ?? '';
    }
    return row;
  });

  return stringify(rows, {
    header,
    columns,
    delimiter,
  });
}
