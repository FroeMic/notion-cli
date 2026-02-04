import { formatJson as _formatJson, type JsonFormatterOptions } from './json.js';
import {
  formatTable as _formatTable,
  formatKeyValue as _formatKeyValue,
  type TableColumn,
  type TableFormatterOptions,
} from './table.js';
import { formatCsv as _formatCsv, type CsvFormatterOptions } from './csv.js';

export const formatJson = _formatJson;
export const formatTable = _formatTable;
export const formatKeyValue = _formatKeyValue;
export const formatCsv = _formatCsv;

export type { JsonFormatterOptions, TableColumn, TableFormatterOptions, CsvFormatterOptions };

export type OutputFormat = 'json' | 'table' | 'csv';

export function formatOutput(
  data: unknown,
  format: OutputFormat,
  tableColumns?: TableColumn[]
): string {
  switch (format) {
    case 'json':
      return _formatJson(data);
    case 'table':
      if (!Array.isArray(data)) {
        return _formatKeyValue(data as Record<string, unknown>);
      }
      if (!tableColumns) {
        return _formatJson(data);
      }
      return _formatTable(data, { columns: tableColumns });
    case 'csv':
      if (!Array.isArray(data)) {
        return _formatCsv([data]);
      }
      return _formatCsv(data);
    default:
      return _formatJson(data);
  }
}
