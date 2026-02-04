export interface JsonFormatterOptions {
  pretty?: boolean;
  indent?: number;
}

export function formatJson(data: unknown, options: JsonFormatterOptions = {}): string {
  const { pretty = true, indent = 2 } = options;

  if (pretty) {
    return JSON.stringify(data, null, indent);
  }

  return JSON.stringify(data);
}
