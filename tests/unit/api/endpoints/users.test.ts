import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UsersEndpoint } from '../../../../src/api/endpoints/users.js';
import { NotionClient } from '../../../../src/api/client.js';

describe('UsersEndpoint', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
  };
  let usersEndpoint: UsersEndpoint;

  beforeEach(() => {
    mockClient = {
      get: vi.fn(),
    };
    usersEndpoint = new UsersEndpoint(mockClient as unknown as NotionClient);
  });

  describe('list', () => {
    it('should list users without options', async () => {
      const mockResponse = {
        object: 'list',
        results: [
          {
            object: 'user',
            id: 'user-1',
            type: 'person',
            name: 'Alice',
            avatar_url: null,
            person: { email: 'alice@test.com' },
          },
        ],
        next_cursor: null,
        has_more: false,
      };
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await usersEndpoint.list();

      expect(mockClient.get).toHaveBeenCalledWith('/users');
      expect(result.results).toHaveLength(1);
      expect(result.results[0]?.id).toBe('user-1');
    });

    it('should list users with pagination options', async () => {
      const mockResponse = {
        object: 'list',
        results: [],
        next_cursor: 'next-cursor',
        has_more: true,
      };
      mockClient.get.mockResolvedValue(mockResponse);

      await usersEndpoint.list({ page_size: 10, start_cursor: 'cursor-1' });

      expect(mockClient.get).toHaveBeenCalledWith(
        '/users?start_cursor=cursor-1&page_size=10'
      );
    });
  });

  describe('get', () => {
    it('should get user by ID', async () => {
      const mockUser = {
        object: 'user',
        id: 'user-1',
        type: 'person',
        name: 'Alice',
        avatar_url: null,
        person: { email: 'alice@test.com' },
      };
      mockClient.get.mockResolvedValue(mockUser);

      const result = await usersEndpoint.get('user-1');

      expect(mockClient.get).toHaveBeenCalledWith('/users/user-1');
      expect(result.id).toBe('user-1');
    });
  });

  describe('me', () => {
    it('should get current bot user', async () => {
      const mockUser = {
        object: 'user',
        id: 'bot-1',
        type: 'bot',
        name: 'Test Bot',
        avatar_url: null,
        bot: {
          owner: { type: 'workspace', workspace: true },
          workspace_name: 'Test Workspace',
        },
      };
      mockClient.get.mockResolvedValue(mockUser);

      const result = await usersEndpoint.me();

      expect(mockClient.get).toHaveBeenCalledWith('/users/me');
      expect(result.id).toBe('bot-1');
    });
  });
});
