import { NotionClient } from '../client.js';
import { Page, DataSource, Database, PageSchema, DataSourceSchema, DatabaseSchema, PaginatedResponse } from '../types.js';

export interface SearchOptions {
  query?: string;
  filter?: {
    property: 'object';
    value: 'page' | 'data_source' | 'database';
  };
  sort?: {
    direction: 'ascending' | 'descending';
    timestamp: 'last_edited_time';
  };
  start_cursor?: string;
  page_size?: number;
}

export type SearchResult = Page | DataSource | Database;

export class SearchEndpoint {
  constructor(private client: NotionClient) {}

  async search(options: SearchOptions = {}): Promise<PaginatedResponse<SearchResult>> {
    const body: Record<string, unknown> = {};

    if (options.query) {
      body['query'] = options.query;
    }

    if (options.filter) {
      body['filter'] = options.filter;
    }

    if (options.sort) {
      body['sort'] = options.sort;
    }

    if (options.start_cursor) {
      body['start_cursor'] = options.start_cursor;
    }

    if (options.page_size) {
      body['page_size'] = options.page_size;
    }

    const response = await this.client.post<{
      object: 'list';
      results: unknown[];
      next_cursor: string | null;
      has_more: boolean;
    }>('/search', body);

    const results = response.results.map((result) => {
      const obj = result as { object: string };
      if (obj.object === 'page') {
        return PageSchema.parse(result);
      } else if (obj.object === 'data_source') {
        return DataSourceSchema.parse(result);
      } else if (obj.object === 'database') {
        return DatabaseSchema.parse(result);
      }
      throw new Error(`Unknown search result type: ${obj.object}`);
    });

    return {
      object: 'list',
      results,
      next_cursor: response.next_cursor,
      has_more: response.has_more,
    };
  }

  async searchPages(
    query?: string,
    options: Omit<SearchOptions, 'query' | 'filter'> = {}
  ): Promise<PaginatedResponse<Page>> {
    const result = await this.search({
      ...options,
      query,
      filter: { property: 'object', value: 'page' },
    });

    return {
      ...result,
      results: result.results as Page[],
    };
  }

  async searchDataSources(
    query?: string,
    options: Omit<SearchOptions, 'query' | 'filter'> = {}
  ): Promise<PaginatedResponse<DataSource>> {
    const result = await this.search({
      ...options,
      query,
      filter: { property: 'object', value: 'data_source' },
    });

    return {
      ...result,
      results: result.results as DataSource[],
    };
  }

  async searchDatabases(
    query?: string,
    options: Omit<SearchOptions, 'query' | 'filter'> = {}
  ): Promise<PaginatedResponse<Database>> {
    const result = await this.search({
      ...options,
      query,
      filter: { property: 'object', value: 'database' },
    });

    return {
      ...result,
      results: result.results as Database[],
    };
  }
}
