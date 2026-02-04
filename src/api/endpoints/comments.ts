import { NotionClient } from '../client.js';
import { Comment, CommentSchema, RichText, PaginatedResponse } from '../types.js';

export interface CreateCommentOptions {
  parent: { page_id: string } | { discussion_id: string };
  rich_text: RichText[];
}

export interface ListCommentsOptions {
  block_id: string;
  start_cursor?: string;
  page_size?: number;
}

export class CommentsEndpoint {
  constructor(private client: NotionClient) {}

  async create(options: CreateCommentOptions): Promise<Comment> {
    const body: Record<string, unknown> = {
      rich_text: options.rich_text,
    };

    if ('page_id' in options.parent) {
      body['parent'] = { page_id: options.parent.page_id };
    } else {
      body['discussion_id'] = options.parent.discussion_id;
    }

    const response = await this.client.post<unknown>('/comments', body);
    return CommentSchema.parse(response);
  }

  async list(options: ListCommentsOptions): Promise<PaginatedResponse<Comment>> {
    const params = new URLSearchParams();
    params.set('block_id', options.block_id);

    if (options.start_cursor) {
      params.set('start_cursor', options.start_cursor);
    }

    if (options.page_size) {
      params.set('page_size', options.page_size.toString());
    }

    const response = await this.client.get<{
      object: 'list';
      results: unknown[];
      next_cursor: string | null;
      has_more: boolean;
    }>(`/comments?${params.toString()}`);

    const comments = response.results.map((comment) => CommentSchema.parse(comment));

    return {
      object: 'list',
      results: comments,
      next_cursor: response.next_cursor,
      has_more: response.has_more,
    };
  }
}
