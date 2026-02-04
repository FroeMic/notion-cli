import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { loadConfig, validateApiKey, ConfigError } from '../../../src/utils/config.js';

describe('config', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('validateApiKey', () => {
    it('should accept a valid API key with secret_ prefix', () => {
      const validKey = 'secret_abcdefghijklmnopqrstuvwxyz1234567890abcdefghij';
      expect(() => validateApiKey(validKey)).not.toThrow();
    });

    it('should accept a valid API key with ntn_ prefix', () => {
      const validKey = 'ntn_abcdefghijklmnopqrstuvwxyz1234567890abcdefghij';
      expect(() => validateApiKey(validKey)).not.toThrow();
    });

    it('should reject an empty API key', () => {
      expect(() => validateApiKey('')).toThrow(ConfigError);
      expect(() => validateApiKey('')).toThrow('Notion API key is required');
    });

    it('should reject a key without a valid prefix', () => {
      expect(() => validateApiKey('abcdefghijklmnopqrstuvwxyz1234567890abcdefghij')).toThrow(
        ConfigError
      );
      expect(() => validateApiKey('abcdefghijklmnopqrstuvwxyz1234567890abcdefghij')).toThrow(
        'must start with one of'
      );
    });

    it('should reject a key that is too short', () => {
      expect(() => validateApiKey('secret_tooshort')).toThrow(ConfigError);
      expect(() => validateApiKey('secret_tooshort')).toThrow('too short');
    });
  });

  describe('loadConfig', () => {
    it('should load API key from environment variable', () => {
      process.env['NOTION_API_KEY'] =
        'secret_abcdefghijklmnopqrstuvwxyz1234567890';
      const config = loadConfig();
      expect(config.apiKey).toBe(
        'secret_abcdefghijklmnopqrstuvwxyz1234567890'
      );
    });

    it('should override API key with provided value', () => {
      process.env['NOTION_API_KEY'] =
        'secret_abcdefghijklmnopqrstuvwxyz1234567890';
      const overrideKey = 'ntn_overridekey1234567890abcdefghijklmnop';
      const config = loadConfig({ apiKey: overrideKey });
      expect(config.apiKey).toBe(overrideKey);
    });

    it('should throw if no API key is available', () => {
      delete process.env['NOTION_API_KEY'];
      expect(() => loadConfig()).toThrow(ConfigError);
    });

    it('should set debug to false by default', () => {
      process.env['NOTION_API_KEY'] =
        'secret_abcdefghijklmnopqrstuvwxyz1234567890abcdefghij';
      const config = loadConfig();
      expect(config.debug).toBe(false);
    });

    it('should set debug to true when NOTION_DEBUG is true', () => {
      process.env['NOTION_API_KEY'] =
        'secret_abcdefghijklmnopqrstuvwxyz1234567890abcdefghij';
      process.env['NOTION_DEBUG'] = 'true';
      const config = loadConfig();
      expect(config.debug).toBe(true);
    });

    it('should override debug with provided value', () => {
      process.env['NOTION_API_KEY'] =
        'secret_abcdefghijklmnopqrstuvwxyz1234567890abcdefghij';
      process.env['NOTION_DEBUG'] = 'false';
      const config = loadConfig({ debug: true });
      expect(config.debug).toBe(true);
    });
  });
});
