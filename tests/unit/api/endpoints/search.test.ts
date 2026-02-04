import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SearchEndpoint } from '../../../../src/api/endpoints/search.js';
import { NotionClient } from '../../../../src/api/client.js';

describe('SearchEndpoint', () => {
  let mockClient: {
    post: ReturnType<typeof vi.fn>;
  };
  let searchEndpoint: SearchEndpoint;

  beforeEach(() => {
    mockClient = {
      post: vi.fn(),
    };
    searchEndpoint = new SearchEndpoint(mockClient as unknown as NotionClient);
  });

  describe('search', () => {
    it('should search without options', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.post.mockResolvedValue(mockResponse);

      await searchEndpoint.search();

      expect(mockClient.post).toHaveBeenCalledWith('/search', {});
    });

    it('should search with query', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.post.mockResolvedValue(mockResponse);

      await searchEndpoint.search({ query: 'test' });

      expect(mockClient.post).toHaveBeenCalledWith('/search', { query: 'test' });
    });

    it('should search with filter', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.post.mockResolvedValue(mockResponse);

      await searchEndpoint.search({
        filter: { property: 'object', value: 'page' },
      });

      expect(mockClient.post).toHaveBeenCalledWith('/search', {
        filter: { property: 'object', value: 'page' },
      });
    });

    it('should search with sort', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.post.mockResolvedValue(mockResponse);

      await searchEndpoint.search({
        sort: { direction: 'descending', timestamp: 'last_edited_time' },
      });

      expect(mockClient.post).toHaveBeenCalledWith('/search', {
        sort: { direction: 'descending', timestamp: 'last_edited_time' },
      });
    });

    it('should search with pagination', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.post.mockResolvedValue(mockResponse);

      await searchEndpoint.search({
        page_size: 10,
        start_cursor: 'cursor-1',
      });

      expect(mockClient.post).toHaveBeenCalledWith('/search', {
        page_size: 10,
        start_cursor: 'cursor-1',
      });
    });

    it('should parse page results', async () => {
      const mockResponse = {
        object: 'list',
        results: [
          {
            object: 'page',
            id: 'page-1',
            created_time: '2024-01-01T00:00:00.000Z',
            last_edited_time: '2024-01-01T00:00:00.000Z',
            created_by: { object: 'user', id: 'user-1' },
            last_edited_by: { object: 'user', id: 'user-1' },
            parent: { type: 'workspace', workspace: true },
            archived: false,
            in_trash: false,
            properties: {
              title: {
                id: 'title',
                type: 'title',
                title: [{ type: 'text', text: { content: 'Test Page' } }],
              },
            },
            url: 'https://notion.so/test-page',
          },
        ],
        next_cursor: null,
        has_more: false,
      };
      mockClient.post.mockResolvedValue(mockResponse);

      const result = await searchEndpoint.search();

      expect(result.results).toHaveLength(1);
      expect(result.results[0]?.id).toBe('page-1');
    });
  });

  describe('searchPages', () => {
    it('should search only pages', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.post.mockResolvedValue(mockResponse);

      await searchEndpoint.searchPages('test');

      expect(mockClient.post).toHaveBeenCalledWith('/search', {
        query: 'test',
        filter: { property: 'object', value: 'page' },
      });
    });
  });

  describe('searchDataSources', () => {
    it('should search only data sources', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.post.mockResolvedValue(mockResponse);

      await searchEndpoint.searchDataSources('test');

      expect(mockClient.post).toHaveBeenCalledWith('/search', {
        query: 'test',
        filter: { property: 'object', value: 'data_source' },
      });
    });
  });
});
