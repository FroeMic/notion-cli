import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DatabasesEndpoint } from '../../../../src/api/endpoints/databases.js';
import { NotionClient } from '../../../../src/api/client.js';

describe('DatabasesEndpoint', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
  };
  let databasesEndpoint: DatabasesEndpoint;

  const mockDatabase = {
    object: 'database',
    id: 'db-1',
    title: [{ type: 'text', text: { content: 'Test Database' } }],
    description: [],
    created_time: '2024-01-01T00:00:00.000Z',
    last_edited_time: '2024-01-01T00:00:00.000Z',
    created_by: { object: 'user', id: 'user-1' },
    last_edited_by: { object: 'user', id: 'user-1' },
    parent: { type: 'workspace', workspace: true },
    url: 'https://notion.so/db-1',
    is_inline: false,
    archived: false,
    in_trash: false,
    properties: {
      Name: {
        id: 'title',
        name: 'Name',
        type: 'title',
        title: {},
      },
    },
  };

  const mockPage = {
    object: 'page',
    id: 'page-1',
    created_time: '2024-01-01T00:00:00.000Z',
    last_edited_time: '2024-01-01T00:00:00.000Z',
    created_by: { object: 'user', id: 'user-1' },
    last_edited_by: { object: 'user', id: 'user-1' },
    parent: { type: 'database_id', database_id: 'db-1' },
    archived: false,
    in_trash: false,
    properties: {
      Name: {
        id: 'title',
        type: 'title',
        title: [{ type: 'text', text: { content: 'Test Page' } }],
      },
    },
    url: 'https://notion.so/page-1',
  };

  beforeEach(() => {
    mockClient = {
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
    };
    databasesEndpoint = new DatabasesEndpoint(mockClient as unknown as NotionClient);
  });

  describe('create', () => {
    it('should create a database', async () => {
      mockClient.post.mockResolvedValue(mockDatabase);

      const result = await databasesEndpoint.create({
        parent: { type: 'page_id', page_id: 'page-1' },
        title: [{ type: 'text', text: { content: 'Test Database' } }],
        properties: {
          Name: { title: {} },
        },
      });

      expect(mockClient.post).toHaveBeenCalledWith('/databases', {
        parent: { type: 'page_id', page_id: 'page-1' },
        title: [{ type: 'text', text: { content: 'Test Database' } }],
        properties: {
          Name: { title: {} },
        },
      });
      expect(result.id).toBe('db-1');
    });

    it('should create an inline database', async () => {
      mockClient.post.mockResolvedValue({ ...mockDatabase, is_inline: true });

      await databasesEndpoint.create({
        parent: { type: 'page_id', page_id: 'page-1' },
        title: [{ type: 'text', text: { content: 'Test' } }],
        properties: { Name: { title: {} } },
        is_inline: true,
      });

      expect(mockClient.post).toHaveBeenCalledWith('/databases', expect.objectContaining({
        is_inline: true,
      }));
    });
  });

  describe('get', () => {
    it('should get a database by ID', async () => {
      mockClient.get.mockResolvedValue(mockDatabase);

      const result = await databasesEndpoint.get('db-1');

      expect(mockClient.get).toHaveBeenCalledWith('/databases/db-1');
      expect(result.id).toBe('db-1');
    });
  });

  describe('update', () => {
    it('should update a database', async () => {
      mockClient.patch.mockResolvedValue(mockDatabase);

      await databasesEndpoint.update('db-1', {
        title: [{ type: 'text', text: { content: 'Updated Title' } }],
      });

      expect(mockClient.patch).toHaveBeenCalledWith('/databases/db-1', {
        title: [{ type: 'text', text: { content: 'Updated Title' } }],
      });
    });

    it('should update database properties', async () => {
      mockClient.patch.mockResolvedValue(mockDatabase);

      await databasesEndpoint.update('db-1', {
        properties: {
          Status: { select: { options: [{ name: 'Done', color: 'green' }] } },
        },
      });

      expect(mockClient.patch).toHaveBeenCalledWith('/databases/db-1', {
        properties: {
          Status: { select: { options: [{ name: 'Done', color: 'green' }] } },
        },
      });
    });
  });

  describe('queryDataSource', () => {
    it('should query a data source without options', async () => {
      const mockResponse = {
        object: 'list',
        results: [mockPage],
        next_cursor: null,
        has_more: false,
      };
      mockClient.post.mockResolvedValue(mockResponse);

      const result = await databasesEndpoint.queryDataSource('ds-1');

      expect(mockClient.post).toHaveBeenCalledWith('/databases/ds-1/query', {});
      expect(result.results).toHaveLength(1);
    });

    it('should query with filter', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.post.mockResolvedValue(mockResponse);

      const filter = {
        property: 'Status',
        select: { equals: 'Done' },
      };

      await databasesEndpoint.queryDataSource('ds-1', { filter });

      expect(mockClient.post).toHaveBeenCalledWith('/databases/ds-1/query', { filter });
    });

    it('should query with sorts', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.post.mockResolvedValue(mockResponse);

      const sorts = [{ property: 'Name', direction: 'ascending' as const }];

      await databasesEndpoint.queryDataSource('ds-1', { sorts });

      expect(mockClient.post).toHaveBeenCalledWith('/databases/ds-1/query', { sorts });
    });

    it('should query with pagination', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.post.mockResolvedValue(mockResponse);

      await databasesEndpoint.queryDataSource('ds-1', {
        page_size: 10,
        start_cursor: 'cursor',
      });

      expect(mockClient.post).toHaveBeenCalledWith('/databases/ds-1/query', {
        page_size: 10,
        start_cursor: 'cursor',
      });
    });
  });

  describe('archive', () => {
    it('should archive a database', async () => {
      mockClient.patch.mockResolvedValue({ ...mockDatabase, archived: true });

      const result = await databasesEndpoint.archive('db-1');

      expect(mockClient.patch).toHaveBeenCalledWith('/databases/db-1', { archived: true });
      expect(result.archived).toBe(true);
    });
  });
});
