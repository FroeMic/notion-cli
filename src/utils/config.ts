import dotenv from 'dotenv';

dotenv.config();

export interface Config {
  apiKey: string;
  debug: boolean;
}

const API_KEY_PREFIXES = ['secret_', 'ntn_'];
const API_KEY_MIN_LENGTH = 40;

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

export function validateApiKey(apiKey: string): void {
  if (!apiKey) {
    throw new ConfigError(
      'Notion API key is required. Set NOTION_API_KEY environment variable or use --api-key flag.'
    );
  }

  const hasValidPrefix = API_KEY_PREFIXES.some((prefix) => apiKey.startsWith(prefix));
  if (!hasValidPrefix) {
    throw new ConfigError(
      `Invalid Notion API key format. Key must start with one of: ${API_KEY_PREFIXES.join(', ')}`
    );
  }

  if (apiKey.length < API_KEY_MIN_LENGTH) {
    throw new ConfigError(
      `Invalid Notion API key format. Key appears to be too short.`
    );
  }
}

export function loadConfig(overrides?: Partial<Config>): Config {
  const apiKey = overrides?.apiKey ?? process.env['NOTION_API_KEY'] ?? '';
  const debug = overrides?.debug ?? process.env['NOTION_DEBUG'] === 'true';

  validateApiKey(apiKey);

  return {
    apiKey,
    debug,
  };
}

export function getApiKeyFromEnv(): string | undefined {
  return process.env['NOTION_API_KEY'];
}
