import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CommentsEndpoint } from '../../../../src/api/endpoints/comments.js';
import { NotionClient } from '../../../../src/api/client.js';

describe('CommentsEndpoint', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
  };
  let commentsEndpoint: CommentsEndpoint;

  const mockComment = {
    object: 'comment',
    id: 'comment-1',
    parent: { type: 'page_id', page_id: 'page-1' },
    discussion_id: 'discussion-1',
    created_time: '2024-01-01T00:00:00.000Z',
    last_edited_time: '2024-01-01T00:00:00.000Z',
    created_by: { object: 'user', id: 'user-1' },
    rich_text: [{ type: 'text', text: { content: 'Test comment' } }],
  };

  beforeEach(() => {
    mockClient = {
      get: vi.fn(),
      post: vi.fn(),
    };
    commentsEndpoint = new CommentsEndpoint(mockClient as unknown as NotionClient);
  });

  describe('create', () => {
    it('should create a comment on a page', async () => {
      mockClient.post.mockResolvedValue(mockComment);

      const result = await commentsEndpoint.create({
        parent: { page_id: 'page-1' },
        rich_text: [{ type: 'text', text: { content: 'Test comment' } }],
      });

      expect(mockClient.post).toHaveBeenCalledWith('/comments', {
        parent: { page_id: 'page-1' },
        rich_text: [{ type: 'text', text: { content: 'Test comment' } }],
      });
      expect(result.id).toBe('comment-1');
    });

    it('should reply to a discussion', async () => {
      mockClient.post.mockResolvedValue(mockComment);

      await commentsEndpoint.create({
        parent: { discussion_id: 'discussion-1' },
        rich_text: [{ type: 'text', text: { content: 'Reply' } }],
      });

      expect(mockClient.post).toHaveBeenCalledWith('/comments', {
        discussion_id: 'discussion-1',
        rich_text: [{ type: 'text', text: { content: 'Reply' } }],
      });
    });
  });

  describe('list', () => {
    it('should list comments on a block', async () => {
      const mockResponse = {
        object: 'list',
        results: [mockComment],
        next_cursor: null,
        has_more: false,
      };
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await commentsEndpoint.list({ block_id: 'block-1' });

      expect(mockClient.get).toHaveBeenCalledWith('/comments?block_id=block-1');
      expect(result.results).toHaveLength(1);
    });

    it('should list comments with pagination', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: null,
        has_more: false,
      };
      mockClient.get.mockResolvedValue(mockResponse);

      await commentsEndpoint.list({
        block_id: 'block-1',
        page_size: 10,
        start_cursor: 'cursor',
      });

      expect(mockClient.get).toHaveBeenCalledWith(
        '/comments?block_id=block-1&start_cursor=cursor&page_size=10'
      );
    });
  });
});
