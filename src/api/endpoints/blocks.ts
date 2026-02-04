import { NotionClient } from '../client.js';
import { Block, BlockSchema, PaginatedResponse } from '../types.js';

export interface GetBlockChildrenOptions {
  start_cursor?: string;
  page_size?: number;
}

export interface AppendBlockChildrenOptions {
  children: BlockInput[];
  after?: string;
}

export type BlockInput = Record<string, unknown>;

export interface BlockUpdate {
  [key: string]: unknown;
  archived?: boolean;
}

export class BlocksEndpoint {
  constructor(private client: NotionClient) {}

  async get(blockId: string): Promise<Block> {
    const response = await this.client.get<unknown>(`/blocks/${blockId}`);
    return BlockSchema.parse(response);
  }

  async getChildren(
    blockId: string,
    options: GetBlockChildrenOptions = {}
  ): Promise<PaginatedResponse<Block>> {
    const params = new URLSearchParams();

    if (options.start_cursor) {
      params.set('start_cursor', options.start_cursor);
    }

    if (options.page_size) {
      params.set('page_size', options.page_size.toString());
    }

    const query = params.toString();
    const path = query
      ? `/blocks/${blockId}/children?${query}`
      : `/blocks/${blockId}/children`;

    const response = await this.client.get<{
      object: 'list';
      results: unknown[];
      next_cursor: string | null;
      has_more: boolean;
    }>(path);

    const blocks = response.results.map((block) => BlockSchema.parse(block));

    return {
      object: 'list',
      results: blocks,
      next_cursor: response.next_cursor,
      has_more: response.has_more,
    };
  }

  async append(
    blockId: string,
    options: AppendBlockChildrenOptions
  ): Promise<PaginatedResponse<Block>> {
    const body: Record<string, unknown> = {
      children: options.children,
    };

    if (options.after) {
      body['after'] = options.after;
    }

    const response = await this.client.patch<{
      object: 'list';
      results: unknown[];
      next_cursor: string | null;
      has_more: boolean;
    }>(`/blocks/${blockId}/children`, body);

    const blocks = response.results.map((block) => BlockSchema.parse(block));

    return {
      object: 'list',
      results: blocks,
      next_cursor: response.next_cursor,
      has_more: response.has_more,
    };
  }

  async update(blockId: string, update: BlockUpdate): Promise<Block> {
    const response = await this.client.patch<unknown>(`/blocks/${blockId}`, update);
    return BlockSchema.parse(response);
  }

  async delete(blockId: string): Promise<Block> {
    const response = await this.client.delete<unknown>(`/blocks/${blockId}`);
    return BlockSchema.parse(response);
  }

  async archive(blockId: string): Promise<Block> {
    return this.update(blockId, { archived: true });
  }
}
