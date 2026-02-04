import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { NotionClient, createClient } from '../../../src/api/client.js';
import { PagesEndpoint } from '../../../src/api/endpoints/pages.js';
import { SearchEndpoint } from '../../../src/api/endpoints/search.js';
import { loadConfig } from '../../../src/utils/config.js';
import { createRichText } from '../../../src/api/types.js';

describe('PagesEndpoint Integration', () => {
  let client: NotionClient;
  let pagesEndpoint: PagesEndpoint;
  let searchEndpoint: SearchEndpoint;
  let testPageId: string | undefined;
  let parentPageId: string | undefined;

  beforeAll(async () => {
    const config = loadConfig();
    client = createClient(config);
    pagesEndpoint = new PagesEndpoint(client);
    searchEndpoint = new SearchEndpoint(client);

    const searchResults = await searchEndpoint.searchPages(undefined, { page_size: 1 });
    if (searchResults.results.length > 0 && searchResults.results[0]) {
      parentPageId = searchResults.results[0].id;
    }
  });

  afterAll(async () => {
    if (testPageId) {
      try {
        await pagesEndpoint.trash(testPageId);
      } catch {
        // Ignore cleanup errors
      }
    }
  });

  describe('create', () => {
    it('should create a new page', async () => {
      if (!parentPageId) {
        console.warn('Skipping test: No parent page found in workspace');
        return;
      }

      const page = await pagesEndpoint.create({
        parent: { type: 'page_id', page_id: parentPageId },
        properties: {
          title: { title: [createRichText('[TEST] Integration Test Page')] },
        },
        icon: { type: 'emoji', emoji: '🧪' },
      });

      testPageId = page.id;

      expect(page).toBeDefined();
      expect(page.object).toBe('page');
      expect(page.id).toBeDefined();
      expect(page.archived).toBe(false);
    });
  });

  describe('get', () => {
    it('should get a page by ID', async () => {
      if (!testPageId) {
        console.warn('Skipping test: No test page created');
        return;
      }

      const page = await pagesEndpoint.get(testPageId);

      expect(page).toBeDefined();
      expect(page.id).toBe(testPageId);
      expect(page.object).toBe('page');
    });
  });

  describe('update', () => {
    it('should update a page', async () => {
      if (!testPageId) {
        console.warn('Skipping test: No test page created');
        return;
      }

      const page = await pagesEndpoint.update(testPageId, {
        icon: { type: 'emoji', emoji: '✅' },
      });

      expect(page).toBeDefined();
      expect(page.id).toBe(testPageId);
      expect(page.icon).toBeDefined();
      if (page.icon && 'emoji' in page.icon) {
        expect(page.icon.emoji).toBe('✅');
      }
    });
  });

  describe('archive', () => {
    it('should archive a page', async () => {
      if (!testPageId) {
        console.warn('Skipping test: No test page created');
        return;
      }

      const page = await pagesEndpoint.archive(testPageId);

      expect(page).toBeDefined();
      expect(page.archived).toBe(true);
    });
  });

  describe('restore', () => {
    it('should restore an archived page', async () => {
      if (!testPageId) {
        console.warn('Skipping test: No test page created');
        return;
      }

      const page = await pagesEndpoint.restore(testPageId);

      expect(page).toBeDefined();
      expect(page.archived).toBe(false);
    });
  });
});
