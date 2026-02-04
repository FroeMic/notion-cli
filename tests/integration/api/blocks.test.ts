import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { NotionClient, createClient } from '../../../src/api/client.js';
import { PagesEndpoint } from '../../../src/api/endpoints/pages.js';
import { BlocksEndpoint } from '../../../src/api/endpoints/blocks.js';
import { SearchEndpoint } from '../../../src/api/endpoints/search.js';
import { loadConfig } from '../../../src/utils/config.js';
import { createRichText } from '../../../src/api/types.js';

describe('BlocksEndpoint Integration', () => {
  let client: NotionClient;
  let blocksEndpoint: BlocksEndpoint;
  let pagesEndpoint: PagesEndpoint;
  let searchEndpoint: SearchEndpoint;
  let testPageId: string | undefined;
  let testBlockId: string | undefined;

  beforeAll(async () => {
    const config = loadConfig();
    client = createClient(config);
    blocksEndpoint = new BlocksEndpoint(client);
    pagesEndpoint = new PagesEndpoint(client);
    searchEndpoint = new SearchEndpoint(client);

    const searchResults = await searchEndpoint.searchPages(undefined, { page_size: 1 });
    if (searchResults.results.length > 0 && searchResults.results[0]) {
      const parentPageId = searchResults.results[0].id;

      const page = await pagesEndpoint.create({
        parent: { type: 'page_id', page_id: parentPageId },
        properties: {
          title: { title: [createRichText('[TEST] Blocks Integration Test')] },
        },
      });
      testPageId = page.id;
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

  describe('append', () => {
    it('should append blocks to a page', async () => {
      if (!testPageId) {
        console.warn('Skipping test: No test page created');
        return;
      }

      const response = await blocksEndpoint.append(testPageId, {
        children: [
          {
            type: 'paragraph',
            paragraph: {
              rich_text: [{ type: 'text', text: { content: 'Test paragraph' } }],
            },
          },
          {
            type: 'heading_2',
            heading_2: {
              rich_text: [{ type: 'text', text: { content: 'Test Heading' } }],
            },
          },
        ],
      });

      expect(response).toBeDefined();
      expect(response.object).toBe('list');
      expect(response.results.length).toBeGreaterThan(0);

      if (response.results[0]) {
        testBlockId = response.results[0].id;
      }
    });
  });

  describe('getChildren', () => {
    it('should get children of a page', async () => {
      if (!testPageId) {
        console.warn('Skipping test: No test page created');
        return;
      }

      const response = await blocksEndpoint.getChildren(testPageId);

      expect(response).toBeDefined();
      expect(response.object).toBe('list');
      expect(Array.isArray(response.results)).toBe(true);
    });
  });

  describe('get', () => {
    it('should get a block by ID', async () => {
      if (!testBlockId) {
        console.warn('Skipping test: No test block created');
        return;
      }

      const block = await blocksEndpoint.get(testBlockId);

      expect(block).toBeDefined();
      expect(block.id).toBe(testBlockId);
      expect(block.object).toBe('block');
    });
  });

  describe('update', () => {
    it('should update a block', async () => {
      if (!testBlockId) {
        console.warn('Skipping test: No test block created');
        return;
      }

      const block = await blocksEndpoint.update(testBlockId, {
        paragraph: {
          rich_text: [{ type: 'text', text: { content: 'Updated paragraph' } }],
        },
      });

      expect(block).toBeDefined();
      expect(block.id).toBe(testBlockId);
    });
  });

  describe('delete', () => {
    it('should delete a block', async () => {
      if (!testBlockId) {
        console.warn('Skipping test: No test block created');
        return;
      }

      const block = await blocksEndpoint.delete(testBlockId);

      expect(block).toBeDefined();
      expect(block.archived).toBe(true);
    });
  });
});
