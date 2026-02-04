import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FileUploadsEndpoint } from '../../../../src/api/endpoints/file-uploads.js';
import { NotionClient } from '../../../../src/api/client.js';

describe('FileUploadsEndpoint', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
  };
  let fileUploadsEndpoint: FileUploadsEndpoint;

  const mockFileUpload = {
    object: 'file_upload',
    id: 'upload-1',
    created_time: '2024-01-01T00:00:00.000Z',
    status: 'uploaded',
    filename: 'test.pdf',
    file_size: 1024,
  };

  beforeEach(() => {
    mockClient = {
      get: vi.fn(),
      post: vi.fn(),
    };
    fileUploadsEndpoint = new FileUploadsEndpoint(mockClient as unknown as NotionClient);
  });

  describe('create', () => {
    it('should create a single-part file upload', async () => {
      mockClient.post.mockResolvedValue(mockFileUpload);

      const result = await fileUploadsEndpoint.create({
        mode: 'single_part',
        filename: 'test.pdf',
        content_type: 'application/pdf',
      });

      expect(mockClient.post).toHaveBeenCalledWith('/file-uploads', {
        mode: 'single_part',
        filename: 'test.pdf',
        content_type: 'application/pdf',
      });
      expect(result.id).toBe('upload-1');
    });

    it('should create a multi-part file upload', async () => {
      mockClient.post.mockResolvedValue(mockFileUpload);

      await fileUploadsEndpoint.create({
        mode: 'multi_part',
        filename: 'large-file.zip',
        number_of_parts: 3,
      });

      expect(mockClient.post).toHaveBeenCalledWith('/file-uploads', {
        mode: 'multi_part',
        filename: 'large-file.zip',
        number_of_parts: 3,
      });
    });

    it('should create a file upload from external URL', async () => {
      mockClient.post.mockResolvedValue(mockFileUpload);

      await fileUploadsEndpoint.create({
        mode: 'single_part',
        external_url: 'https://example.com/file.pdf',
      });

      expect(mockClient.post).toHaveBeenCalledWith('/file-uploads', {
        mode: 'single_part',
        external_url: 'https://example.com/file.pdf',
      });
    });
  });

  describe('complete', () => {
    it('should complete a file upload', async () => {
      mockClient.post.mockResolvedValue({ ...mockFileUpload, status: 'uploaded' });

      const result = await fileUploadsEndpoint.complete('upload-1');

      expect(mockClient.post).toHaveBeenCalledWith('/file-uploads/upload-1/complete', {});
      expect(result.status).toBe('uploaded');
    });
  });

  describe('get', () => {
    it('should get a file upload by ID', async () => {
      mockClient.get.mockResolvedValue(mockFileUpload);

      const result = await fileUploadsEndpoint.get('upload-1');

      expect(mockClient.get).toHaveBeenCalledWith('/file-uploads/upload-1');
      expect(result.id).toBe('upload-1');
    });
  });
});
