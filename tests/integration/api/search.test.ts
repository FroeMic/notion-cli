import { describe, it, expect, beforeAll } from 'vitest';
import { NotionClient, createClient } from '../../../src/api/client.js';
import { SearchEndpoint } from '../../../src/api/endpoints/search.js';
import { loadConfig } from '../../../src/utils/config.js';

describe('SearchEndpoint Integration', () => {
  let client: NotionClient;
  let searchEndpoint: SearchEndpoint;

  beforeAll(() => {
    const config = loadConfig();
    client = createClient(config);
    searchEndpoint = new SearchEndpoint(client);
  });

  describe('search', () => {
    it('should search without query', async () => {
      const response = await searchEndpoint.search({ page_size: 5 });

      expect(response).toBeDefined();
      expect(response.object).toBe('list');
      expect(Array.isArray(response.results)).toBe(true);
      expect(typeof response.has_more).toBe('boolean');
    });

    it('should search with query', async () => {
      const response = await searchEndpoint.search({
        query: 'test',
        page_size: 5,
      });

      expect(response).toBeDefined();
      expect(response.object).toBe('list');
      expect(Array.isArray(response.results)).toBe(true);
    });

    it('should search with sort', async () => {
      const response = await searchEndpoint.search({
        sort: {
          direction: 'descending',
          timestamp: 'last_edited_time',
        },
        page_size: 5,
      });

      expect(response).toBeDefined();
      expect(response.object).toBe('list');
    });
  });

  describe('searchPages', () => {
    it('should search only pages', async () => {
      const response = await searchEndpoint.searchPages(undefined, { page_size: 5 });

      expect(response).toBeDefined();
      expect(response.object).toBe('list');
      response.results.forEach((result) => {
        expect(result.object).toBe('page');
      });
    });
  });

  describe('searchDataSources', () => {
    // Note: The Notion Search API currently only supports filtering by 'page' or 'database'.
    // The 'data_source' filter is part of a newer API that isn't supported in search.
    // This test is skipped until Notion adds data_source support to search.
    it.skip('should search only data sources', async () => {
      const response = await searchEndpoint.searchDataSources(undefined, { page_size: 5 });

      expect(response).toBeDefined();
      expect(response.object).toBe('list');
      response.results.forEach((result) => {
        expect(result.object).toBe('data_source');
      });
    });
  });

  describe('searchDatabases', () => {
    it('should search only databases', async () => {
      const response = await searchEndpoint.searchDatabases(undefined, { page_size: 5 });

      expect(response).toBeDefined();
      expect(response.object).toBe('list');
      response.results.forEach((result) => {
        expect(result.object).toBe('database');
      });
    });
  });
});
