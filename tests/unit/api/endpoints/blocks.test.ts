import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BlocksEndpoint } from '../../../../src/api/endpoints/blocks.js';
import { NotionClient } from '../../../../src/api/client.js';

describe('BlocksEndpoint', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let blocksEndpoint: BlocksEndpoint;

  const mockBlock = {
    object: 'block',
    id: 'block-1',
    type: 'paragraph',
    paragraph: {
      rich_text: [{ type: 'text', text: { content: 'Test paragraph' } }],
      color: 'default',
    },
    has_children: false,
  };

  beforeEach(() => {
    mockClient = {
      get: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    blocksEndpoint = new BlocksEndpoint(mockClient as unknown as NotionClient);
  });

  describe('get', () => {
    it('should get a block by ID', async () => {
      mockClient.get.mockResolvedValue(mockBlock);

      const result = await blocksEndpoint.get('block-1');

      expect(mockClient.get).toHaveBeenCalledWith('/blocks/block-1');
      expect(result.id).toBe('block-1');
    });
  });

  describe('getChildren', () => {
    it('should get block children', async () => {
      const mockResponse = {
        object: 'list',
        results: [mockBlock],
        next_cursor: null,
        has_more: false,
      };
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await blocksEndpoint.getChildren('block-1');

      expect(mockClient.get).toHaveBeenCalledWith('/blocks/block-1/children');
      expect(result.results).toHaveLength(1);
    });

    it('should get block children with pagination', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.get.mockResolvedValue(mockResponse);

      await blocksEndpoint.getChildren('block-1', {
        page_size: 10,
        start_cursor: 'cursor',
      });

      expect(mockClient.get).toHaveBeenCalledWith(
        '/blocks/block-1/children?start_cursor=cursor&page_size=10'
      );
    });
  });

  describe('append', () => {
    it('should append children to a block', async () => {
      const mockResponse = {
        object: 'list',
        results: [mockBlock],
        next_cursor: null,
        has_more: false,
      };
      mockClient.patch.mockResolvedValue(mockResponse);

      const children = [
        {
          type: 'paragraph',
          paragraph: {
            rich_text: [{ type: 'text', text: { content: 'New paragraph' } }],
          },
        },
      ];

      const result = await blocksEndpoint.append('block-1', { children });

      expect(mockClient.patch).toHaveBeenCalledWith('/blocks/block-1/children', {
        children,
      });
      expect(result.results).toHaveLength(1);
    });

    it('should append children after a specific block', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.patch.mockResolvedValue(mockResponse);

      await blocksEndpoint.append('block-1', {
        children: [],
        after: 'block-0',
      });

      expect(mockClient.patch).toHaveBeenCalledWith('/blocks/block-1/children', {
        children: [],
        after: 'block-0',
      });
    });
  });

  describe('update', () => {
    it('should update a block', async () => {
      mockClient.patch.mockResolvedValue(mockBlock);

      const update = {
        paragraph: {
          rich_text: [{ type: 'text', text: { content: 'Updated' } }],
        },
      };

      const result = await blocksEndpoint.update('block-1', update);

      expect(mockClient.patch).toHaveBeenCalledWith('/blocks/block-1', update);
      expect(result.id).toBe('block-1');
    });
  });

  describe('delete', () => {
    it('should delete a block', async () => {
      const deletedBlock = { ...mockBlock, archived: true };
      mockClient.delete.mockResolvedValue(deletedBlock);

      const result = await blocksEndpoint.delete('block-1');

      expect(mockClient.delete).toHaveBeenCalledWith('/blocks/block-1');
      expect(result.id).toBe('block-1');
    });
  });

  describe('archive', () => {
    it('should archive a block', async () => {
      const archivedBlock = { ...mockBlock, archived: true };
      mockClient.patch.mockResolvedValue(archivedBlock);

      const result = await blocksEndpoint.archive('block-1');

      expect(mockClient.patch).toHaveBeenCalledWith('/blocks/block-1', { archived: true });
      expect(result.archived).toBe(true);
    });
  });
});
