import { NotionClient } from '../client.js';
import {
  Page,
  PageSchema,
  Parent,
  RichText,
  FileObject,
  Icon,
  PropertyValue,
} from '../types.js';

export interface CreatePageOptions {
  parent: Parent;
  properties: Record<string, CreatePropertyValue>;
  icon?: Icon;
  cover?: FileObject;
  children?: unknown[];
}

export interface UpdatePageOptions {
  properties?: Record<string, CreatePropertyValue>;
  icon?: Icon | null;
  cover?: FileObject | null;
  archived?: boolean;
  in_trash?: boolean;
}

export interface GetPageOptions {
  filter_properties?: string[];
}

export interface PagePropertyItemOptions {
  start_cursor?: string;
  page_size?: number;
}

export interface PropertyItemResponse {
  object: 'property_item' | 'list';
  type: string;
  id?: string;
  results?: PropertyValue[];
  next_cursor?: string | null;
  has_more?: boolean;
  [key: string]: unknown;
}

export type CreatePropertyValue =
  | { title: RichText[] }
  | { rich_text: RichText[] }
  | { number: number | null }
  | { select: { name: string } | { id: string } | null }
  | { multi_select: Array<{ name: string } | { id: string }> }
  | { status: { name: string } | { id: string } | null }
  | { date: { start: string; end?: string | null; time_zone?: string | null } | null }
  | { people: Array<{ id: string }> }
  | { files: Array<{ name: string; external?: { url: string }; file_upload?: { id: string } }> }
  | { checkbox: boolean }
  | { url: string | null }
  | { email: string | null }
  | { phone_number: string | null }
  | { relation: Array<{ id: string }> };

export class PagesEndpoint {
  constructor(private client: NotionClient) {}

  async create(options: CreatePageOptions): Promise<Page> {
    const body: Record<string, unknown> = {
      parent: options.parent,
      properties: options.properties,
    };

    if (options.icon) {
      body['icon'] = options.icon;
    }

    if (options.cover) {
      body['cover'] = options.cover;
    }

    if (options.children) {
      body['children'] = options.children;
    }

    const response = await this.client.post<unknown>('/pages', body);
    return PageSchema.parse(response);
  }

  async get(pageId: string, options: GetPageOptions = {}): Promise<Page> {
    let path = `/pages/${pageId}`;

    if (options.filter_properties && options.filter_properties.length > 0) {
      const params = new URLSearchParams();
      options.filter_properties.forEach((prop) => {
        params.append('filter_properties', prop);
      });
      path += `?${params.toString()}`;
    }

    const response = await this.client.get<unknown>(path);
    return PageSchema.parse(response);
  }

  async getProperty(
    pageId: string,
    propertyId: string,
    options: PagePropertyItemOptions = {}
  ): Promise<PropertyItemResponse> {
    const params = new URLSearchParams();

    if (options.start_cursor) {
      params.set('start_cursor', options.start_cursor);
    }

    if (options.page_size) {
      params.set('page_size', options.page_size.toString());
    }

    const query = params.toString();
    const path = query
      ? `/pages/${pageId}/properties/${propertyId}?${query}`
      : `/pages/${pageId}/properties/${propertyId}`;

    return this.client.get<PropertyItemResponse>(path);
  }

  async update(pageId: string, options: UpdatePageOptions): Promise<Page> {
    const body: Record<string, unknown> = {};

    if (options.properties !== undefined) {
      body['properties'] = options.properties;
    }

    if (options.icon !== undefined) {
      body['icon'] = options.icon;
    }

    if (options.cover !== undefined) {
      body['cover'] = options.cover;
    }

    if (options.archived !== undefined) {
      body['archived'] = options.archived;
    }

    if (options.in_trash !== undefined) {
      body['in_trash'] = options.in_trash;
    }

    const response = await this.client.patch<unknown>(`/pages/${pageId}`, body);
    return PageSchema.parse(response);
  }

  async archive(pageId: string): Promise<Page> {
    return this.update(pageId, { archived: true });
  }

  async restore(pageId: string): Promise<Page> {
    return this.update(pageId, { archived: false, in_trash: false });
  }

  async trash(pageId: string): Promise<Page> {
    return this.update(pageId, { in_trash: true });
  }
}
