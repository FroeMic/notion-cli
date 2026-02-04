import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PagesEndpoint } from '../../../../src/api/endpoints/pages.js';
import { NotionClient } from '../../../../src/api/client.js';

describe('PagesEndpoint', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
  };
  let pagesEndpoint: PagesEndpoint;

  const mockPage = {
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
  };

  beforeEach(() => {
    mockClient = {
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
    };
    pagesEndpoint = new PagesEndpoint(mockClient as unknown as NotionClient);
  });

  describe('create', () => {
    it('should create a page', async () => {
      mockClient.post.mockResolvedValue(mockPage);

      const result = await pagesEndpoint.create({
        parent: { type: 'workspace', workspace: true },
        properties: {
          title: { title: [{ type: 'text', text: { content: 'Test Page' } }] },
        },
      });

      expect(mockClient.post).toHaveBeenCalledWith('/pages', {
        parent: { type: 'workspace', workspace: true },
        properties: {
          title: { title: [{ type: 'text', text: { content: 'Test Page' } }] },
        },
      });
      expect(result.id).toBe('page-1');
    });

    it('should create a page with icon and cover', async () => {
      mockClient.post.mockResolvedValue(mockPage);

      await pagesEndpoint.create({
        parent: { type: 'workspace', workspace: true },
        properties: {
          title: { title: [{ type: 'text', text: { content: 'Test Page' } }] },
        },
        icon: { type: 'emoji', emoji: '📝' },
        cover: { type: 'external', external: { url: 'https://example.com/cover.png' } },
      });

      expect(mockClient.post).toHaveBeenCalledWith('/pages', {
        parent: { type: 'workspace', workspace: true },
        properties: {
          title: { title: [{ type: 'text', text: { content: 'Test Page' } }] },
        },
        icon: { type: 'emoji', emoji: '📝' },
        cover: { type: 'external', external: { url: 'https://example.com/cover.png' } },
      });
    });
  });

  describe('get', () => {
    it('should get a page by ID', async () => {
      mockClient.get.mockResolvedValue(mockPage);

      const result = await pagesEndpoint.get('page-1');

      expect(mockClient.get).toHaveBeenCalledWith('/pages/page-1');
      expect(result.id).toBe('page-1');
    });

    it('should get a page with filter_properties', async () => {
      mockClient.get.mockResolvedValue(mockPage);

      await pagesEndpoint.get('page-1', { filter_properties: ['title', 'status'] });

      expect(mockClient.get).toHaveBeenCalledWith(
        '/pages/page-1?filter_properties=title&filter_properties=status'
      );
    });
  });

  describe('getProperty', () => {
    it('should get a page property', async () => {
      const mockProperty = {
        object: 'property_item',
        type: 'title',
        id: 'title',
        title: [{ type: 'text', text: { content: 'Test' } }],
      };
      mockClient.get.mockResolvedValue(mockProperty);

      const result = await pagesEndpoint.getProperty('page-1', 'title');

      expect(mockClient.get).toHaveBeenCalledWith('/pages/page-1/properties/title');
      expect(result.type).toBe('title');
    });

    it('should get a page property with pagination', async () => {
      const mockProperty = {
        object: 'list',
        type: 'relation',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.get.mockResolvedValue(mockProperty);

      await pagesEndpoint.getProperty('page-1', 'relation', {
        page_size: 10,
        start_cursor: 'cursor',
      });

      expect(mockClient.get).toHaveBeenCalledWith(
        '/pages/page-1/properties/relation?start_cursor=cursor&page_size=10'
      );
    });
  });

  describe('update', () => {
    it('should update page properties', async () => {
      mockClient.patch.mockResolvedValue(mockPage);

      await pagesEndpoint.update('page-1', {
        properties: {
          title: { title: [{ type: 'text', text: { content: 'Updated' } }] },
        },
      });

      expect(mockClient.patch).toHaveBeenCalledWith('/pages/page-1', {
        properties: {
          title: { title: [{ type: 'text', text: { content: 'Updated' } }] },
        },
      });
    });

    it('should update page icon to null', async () => {
      mockClient.patch.mockResolvedValue(mockPage);

      await pagesEndpoint.update('page-1', { icon: null });

      expect(mockClient.patch).toHaveBeenCalledWith('/pages/page-1', { icon: null });
    });
  });

  describe('archive', () => {
    it('should archive a page', async () => {
      mockClient.patch.mockResolvedValue({ ...mockPage, archived: true });

      const result = await pagesEndpoint.archive('page-1');

      expect(mockClient.patch).toHaveBeenCalledWith('/pages/page-1', { archived: true });
      expect(result.archived).toBe(true);
    });
  });

  describe('restore', () => {
    it('should restore a page', async () => {
      mockClient.patch.mockResolvedValue(mockPage);

      await pagesEndpoint.restore('page-1');

      expect(mockClient.patch).toHaveBeenCalledWith('/pages/page-1', {
        archived: false,
        in_trash: false,
      });
    });
  });

  describe('trash', () => {
    it('should move a page to trash', async () => {
      mockClient.patch.mockResolvedValue({ ...mockPage, in_trash: true });

      const result = await pagesEndpoint.trash('page-1');

      expect(mockClient.patch).toHaveBeenCalledWith('/pages/page-1', { in_trash: true });
      expect(result.in_trash).toBe(true);
    });
  });
});
