import { NotionClient } from '../client.js';
import { User, UserSchema, PaginatedResponse } from '../types.js';

export interface ListUsersOptions {
  start_cursor?: string;
  page_size?: number;
}

export class UsersEndpoint {
  constructor(private client: NotionClient) {}

  async list(options: ListUsersOptions = {}): Promise<PaginatedResponse<User>> {
    const params = new URLSearchParams();
    if (options.start_cursor) {
      params.set('start_cursor', options.start_cursor);
    }
    if (options.page_size) {
      params.set('page_size', options.page_size.toString());
    }

    const query = params.toString();
    const path = query ? `/users?${query}` : '/users';

    const response = await this.client.get<{
      object: 'list';
      results: unknown[];
      next_cursor: string | null;
      has_more: boolean;
    }>(path);

    const users = response.results.map((user) => UserSchema.parse(user));

    return {
      object: 'list',
      results: users,
      next_cursor: response.next_cursor,
      has_more: response.has_more,
    };
  }

  async get(userId: string): Promise<User> {
    const response = await this.client.get<unknown>(`/users/${userId}`);
    return UserSchema.parse(response);
  }

  async me(): Promise<User> {
    const response = await this.client.get<unknown>('/users/me');
    return UserSchema.parse(response);
  }
}
