import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { NotionClient, createClient } from '../../../src/api/client.js';
import { PagesEndpoint } from '../../../src/api/endpoints/pages.js';
import { DatabasesEndpoint } from '../../../src/api/endpoints/databases.js';
import { SearchEndpoint } from '../../../src/api/endpoints/search.js';
import { loadConfig } from '../../../src/utils/config.js';
import { createRichText } from '../../../src/api/types.js';

describe('DatabasesEndpoint Integration', () => {
  let client: NotionClient;
  let databasesEndpoint: DatabasesEndpoint;
  let pagesEndpoint: PagesEndpoint;
  let searchEndpoint: SearchEndpoint;
  let testDatabaseId: string | undefined;
  let parentPageId: string | undefined;

  beforeAll(async () => {
    const config = loadConfig();
    client = createClient(config);
    databasesEndpoint = new DatabasesEndpoint(client);
    pagesEndpoint = new PagesEndpoint(client);
    searchEndpoint = new SearchEndpoint(client);

    const searchResults = await searchEndpoint.searchPages(undefined, { page_size: 1 });
    if (searchResults.results.length > 0 && searchResults.results[0]) {
      parentPageId = searchResults.results[0].id;
    }
  });

  afterAll(async () => {
    if (testDatabaseId) {
      try {
        await databasesEndpoint.archive(testDatabaseId);
      } catch {
        // Ignore cleanup errors
      }
    }
  });

  describe('create', () => {
    it('should create a new database', async () => {
      if (!parentPageId) {
        console.warn('Skipping test: No parent page found in workspace');
        return;
      }

      const database = await databasesEndpoint.create({
        parent: { type: 'page_id', page_id: parentPageId },
        title: [createRichText('[TEST] Integration Test Database')],
        properties: {
          Name: { title: {} },
          Status: {
            select: {
              options: [
                { name: 'To Do', color: 'red' },
                { name: 'In Progress', color: 'yellow' },
                { name: 'Done', color: 'green' },
              ],
            },
          },
          Priority: {
            number: { format: 'number' },
          },
        },
        is_inline: true,
      });

      testDatabaseId = database.id;

      expect(database).toBeDefined();
      expect(database.object).toBe('database');
      expect(database.id).toBeDefined();
      expect(database.is_inline).toBe(true);
    });
  });

  describe('get', () => {
    it('should get a database by ID', async () => {
      if (!testDatabaseId) {
        console.warn('Skipping test: No test database created');
        return;
      }

      const database = await databasesEndpoint.get(testDatabaseId);

      expect(database).toBeDefined();
      expect(database.id).toBe(testDatabaseId);
      expect(database.object).toBe('database');
    });
  });

  describe('update', () => {
    it('should update a database', async () => {
      if (!testDatabaseId) {
        console.warn('Skipping test: No test database created');
        return;
      }

      const database = await databasesEndpoint.update(testDatabaseId, {
        title: [createRichText('[TEST] Updated Database Title')],
        description: [createRichText('This is a test database description')],
      });

      expect(database).toBeDefined();
      expect(database.id).toBe(testDatabaseId);
    });
  });

  describe('queryDataSource', () => {
    it('should query a database for pages', async () => {
      if (!testDatabaseId) {
        console.warn('Skipping test: No test database created');
        return;
      }

      const response = await databasesEndpoint.queryDataSource(testDatabaseId, {
        page_size: 10,
      });

      expect(response).toBeDefined();
      expect(response.object).toBe('list');
      expect(Array.isArray(response.results)).toBe(true);
    });
  });
});
