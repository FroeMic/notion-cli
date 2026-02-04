import { NotionClient } from '../client.js';
import { FileUpload, FileUploadSchema } from '../types.js';

export interface CreateFileUploadOptions {
  mode: 'single_part' | 'multi_part';
  filename?: string;
  content_type?: string;
  number_of_parts?: number;
  external_url?: string;
}

export interface SendFileContentOptions {
  file: Buffer;
  part_number?: number;
}

export class FileUploadsEndpoint {
  constructor(private client: NotionClient) {}

  async create(options: CreateFileUploadOptions): Promise<FileUpload> {
    const body: Record<string, unknown> = {
      mode: options.mode,
    };

    if (options.filename) {
      body['filename'] = options.filename;
    }

    if (options.content_type) {
      body['content_type'] = options.content_type;
    }

    if (options.number_of_parts) {
      body['number_of_parts'] = options.number_of_parts;
    }

    if (options.external_url) {
      body['external_url'] = options.external_url;
    }

    const response = await this.client.post<unknown>('/file-uploads', body);
    return FileUploadSchema.parse(response);
  }

  async sendContent(
    fileUploadId: string,
    options: SendFileContentOptions
  ): Promise<FileUpload> {
    const formData = new FormData();
    const blob = new Blob([options.file]);
    formData.append('file', blob);

    if (options.part_number !== undefined) {
      formData.append('part_number', options.part_number.toString());
    }

    const response = await this.client.post<unknown>(
      `/file-uploads/${fileUploadId}/send`,
      formData
    );
    return FileUploadSchema.parse(response);
  }

  async complete(fileUploadId: string): Promise<FileUpload> {
    const response = await this.client.post<unknown>(
      `/file-uploads/${fileUploadId}/complete`,
      {}
    );
    return FileUploadSchema.parse(response);
  }

  async get(fileUploadId: string): Promise<FileUpload> {
    const response = await this.client.get<unknown>(`/file-uploads/${fileUploadId}`);
    return FileUploadSchema.parse(response);
  }
}
