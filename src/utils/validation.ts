import { z } from 'zod';

const UUID_REGEX = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;

export const UuidSchema = z.string().refine(
  (val) => UUID_REGEX.test(val.replace(/-/g, '')),
  { message: 'Invalid UUID format' }
);

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value.replace(/-/g, ''));
}

export function normalizeUuid(value: string): string {
  const clean = value.replace(/-/g, '');
  if (clean.length !== 32) {
    throw new Error('Invalid UUID format');
  }
  return [
    clean.slice(0, 8),
    clean.slice(8, 12),
    clean.slice(12, 16),
    clean.slice(16, 20),
    clean.slice(20, 32),
  ].join('-');
}

export function parsePageId(input: string): string {
  const urlMatch = input.match(/([0-9a-f]{32})/i);
  if (urlMatch?.[1]) {
    return normalizeUuid(urlMatch[1]);
  }

  if (isValidUuid(input)) {
    return normalizeUuid(input);
  }

  throw new Error(`Invalid page ID or URL: ${input}`);
}

export function parseDatabaseId(input: string): string {
  return parsePageId(input);
}

export function parseBlockId(input: string): string {
  return parsePageId(input);
}

export function validateJsonString(input: string, fieldName: string): unknown {
  try {
    return JSON.parse(input);
  } catch {
    throw new Error(`Invalid JSON for ${fieldName}: ${input}`);
  }
}

export function validatePositiveInteger(
  input: string,
  fieldName: string,
  max?: number
): number {
  const num = parseInt(input, 10);
  if (isNaN(num) || num < 1) {
    throw new Error(`${fieldName} must be a positive integer`);
  }
  if (max !== undefined && num > max) {
    throw new Error(`${fieldName} must be at most ${max}`);
  }
  return num;
}

export function validateEnum<T extends string>(
  input: string,
  allowedValues: readonly T[],
  fieldName: string
): T {
  if (!allowedValues.includes(input as T)) {
    throw new Error(
      `${fieldName} must be one of: ${allowedValues.join(', ')}`
    );
  }
  return input as T;
}
