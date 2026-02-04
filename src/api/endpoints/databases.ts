import { NotionClient } from '../client.js';
import {
  Database,
  DatabaseSchema,
  Page,
  PageSchema,
  Parent,
  RichText,
  Icon,
  FileObject,
  Filter,
  Sort,
  PaginatedResponse,
} from '../types.js';

export interface CreateDatabaseOptions {
  parent: Parent;
  title: RichText[];
  properties: Record<string, PropertySchemaInput>;
  icon?: Icon;
  cover?: FileObject;
  is_inline?: boolean;
}

export interface UpdateDatabaseOptions {
  title?: RichText[];
  description?: RichText[];
  icon?: Icon | null;
  cover?: FileObject | null;
  properties?: Record<string, PropertySchemaInput | null>;
  is_inline?: boolean;
  archived?: boolean;
}

export interface QueryDataSourceOptions {
  filter?: Filter;
  sorts?: Sort[];
  start_cursor?: string;
  page_size?: number;
  filter_properties?: string[];
}

export type PropertySchemaInput =
  | { title: Record<string, never> }
  | { rich_text: Record<string, never> }
  | { number: { format?: string } }
  | { select: { options?: Array<{ name: string; color?: string }> } }
  | { multi_select: { options?: Array<{ name: string; color?: string }> } }
  | { date: Record<string, never> }
  | { people: Record<string, never> }
  | { files: Record<string, never> }
  | { checkbox: Record<string, never> }
  | { url: Record<string, never> }
  | { email: Record<string, never> }
  | { phone_number: Record<string, never> }
  | { formula: { expression: string } }
  | {
      relation: {
        database_id: string;
        type?: 'single_property' | 'dual_property';
        single_property?: Record<string, never>;
        dual_property?: { synced_property_name?: string };
      };
    }
  | {
      rollup: {
        relation_property_name: string;
        rollup_property_name: string;
        function: string;
      };
    }
  | { created_time: Record<string, never> }
  | { created_by: Record<string, never> }
  | { last_edited_time: Record<string, never> }
  | { last_edited_by: Record<string, never> };

export class DatabasesEndpoint {
  constructor(private client: NotionClient) {}

  async create(options: CreateDatabaseOptions): Promise<Database> {
    const body: Record<string, unknown> = {
      parent: options.parent,
      title: options.title,
      properties: options.properties,
    };

    if (options.icon) {
      body['icon'] = options.icon;
    }

    if (options.cover) {
      body['cover'] = options.cover;
    }

    if (options.is_inline !== undefined) {
      body['is_inline'] = options.is_inline;
    }

    const response = await this.client.post<unknown>('/databases', body);
    return DatabaseSchema.parse(response);
  }

  async get(databaseId: string): Promise<Database> {
    const response = await this.client.get<unknown>(`/databases/${databaseId}`);
    return DatabaseSchema.parse(response);
  }

  async update(databaseId: string, options: UpdateDatabaseOptions): Promise<Database> {
    const body: Record<string, unknown> = {};

    if (options.title !== undefined) {
      body['title'] = options.title;
    }

    if (options.description !== undefined) {
      body['description'] = options.description;
    }

    if (options.icon !== undefined) {
      body['icon'] = options.icon;
    }

    if (options.cover !== undefined) {
      body['cover'] = options.cover;
    }

    if (options.properties !== undefined) {
      body['properties'] = options.properties;
    }

    if (options.is_inline !== undefined) {
      body['is_inline'] = options.is_inline;
    }

    if (options.archived !== undefined) {
      body['archived'] = options.archived;
    }

    const response = await this.client.patch<unknown>(`/databases/${databaseId}`, body);
    return DatabaseSchema.parse(response);
  }

  async queryDataSource(
    dataSourceId: string,
    options: QueryDataSourceOptions = {}
  ): Promise<PaginatedResponse<Page>> {
    const body: Record<string, unknown> = {};

    if (options.filter) {
      body['filter'] = options.filter;
    }

    if (options.sorts) {
      body['sorts'] = options.sorts;
    }

    if (options.start_cursor) {
      body['start_cursor'] = options.start_cursor;
    }

    if (options.page_size) {
      body['page_size'] = options.page_size;
    }

    if (options.filter_properties) {
      body['filter_properties'] = options.filter_properties;
    }

    const response = await this.client.post<{
      object: 'list';
      results: unknown[];
      next_cursor: string | null;
      has_more: boolean;
    }>(`/databases/${dataSourceId}/query`, body);

    const pages = response.results.map((page) => PageSchema.parse(page));

    return {
      object: 'list',
      results: pages,
      next_cursor: response.next_cursor,
      has_more: response.has_more,
    };
  }

  async archive(databaseId: string): Promise<Database> {
    return this.update(databaseId, { archived: true });
  }
}
