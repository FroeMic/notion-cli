import { describe, it, expect, beforeAll } from 'vitest';
import { NotionClient, createClient } from '../../../src/api/client.js';
import { UsersEndpoint } from '../../../src/api/endpoints/users.js';
import { loadConfig } from '../../../src/utils/config.js';

describe('UsersEndpoint Integration', () => {
  let client: NotionClient;
  let usersEndpoint: UsersEndpoint;

  beforeAll(() => {
    const config = loadConfig();
    client = createClient(config);
    usersEndpoint = new UsersEndpoint(client);
  });

  describe('me', () => {
    it('should get the current bot user', async () => {
      const user = await usersEndpoint.me();

      expect(user).toBeDefined();
      expect(user.object).toBe('user');
      expect(user.id).toBeDefined();
      expect(user.type).toBe('bot');
    });
  });

  describe('list', () => {
    it('should list users in the workspace', async () => {
      const response = await usersEndpoint.list({ page_size: 10 });

      expect(response).toBeDefined();
      expect(response.object).toBe('list');
      expect(Array.isArray(response.results)).toBe(true);
      expect(typeof response.has_more).toBe('boolean');
    });
  });

  describe('get', () => {
    it('should get a user by ID', async () => {
      const me = await usersEndpoint.me();
      const user = await usersEndpoint.get(me.id);

      expect(user).toBeDefined();
      expect(user.id).toBe(me.id);
      expect(user.object).toBe('user');
    });
  });
});
