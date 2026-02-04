import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import { NotionClient, createClient, getClient } from '../../../src/api/client.js';
import {
  NotionApiError,
  RateLimitError,
  NotFoundError,
  ValidationError,
} from '../../../src/api/errors.js';
import type { Config } from '../../../src/utils/config.js';

vi.mock('axios');

const mockedAxios = vi.mocked(axios, true);

describe('NotionClient', () => {
  const mockConfig: Config = {
    apiKey: 'secret_test_key_1234567890abcdefghijklmnopqrstuvwx',
    debug: false,
  };

  let mockAxiosInstance: {
    request: ReturnType<typeof vi.fn>;
    interceptors: {
      request: { use: ReturnType<typeof vi.fn> };
      response: { use: ReturnType<typeof vi.fn> };
    };
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockAxiosInstance = {
      request: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    };
    mockedAxios.create.mockReturnValue(mockAxiosInstance as unknown as ReturnType<typeof axios.create>);
    mockedAxios.isAxiosError.mockImplementation((error): error is import('axios').AxiosError => {
      return error && typeof error === 'object' && 'isAxiosError' in error;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('constructor', () => {
    it('should create axios instance with correct config', () => {
      new NotionClient(mockConfig);
      expect(mockedAxios.create).toHaveBeenCalledWith({
        baseURL: 'https://api.notion.com/v1',
        timeout: 30000,
        headers: {
          Authorization: `Bearer ${mockConfig.apiKey}`,
          'Notion-Version': '2022-06-28',
          'Content-Type': 'application/json',
        },
      });
    });

    it('should setup debug interceptors when debug is true', () => {
      new NotionClient({ ...mockConfig, debug: true });
      expect(mockAxiosInstance.interceptors.request.use).toHaveBeenCalled();
      expect(mockAxiosInstance.interceptors.response.use).toHaveBeenCalled();
    });
  });

  describe('request', () => {
    it('should make GET request successfully', async () => {
      const responseData = { id: 'test-id', object: 'user' };
      mockAxiosInstance.request.mockResolvedValue({ data: responseData });

      const client = new NotionClient(mockConfig);
      const result = await client.get('/users/me');

      expect(result).toEqual(responseData);
      expect(mockAxiosInstance.request).toHaveBeenCalledWith({
        method: 'GET',
        url: '/users/me',
        timeout: 30000,
      });
    });

    it('should make POST request with data', async () => {
      const requestData = { title: 'Test' };
      const responseData = { id: 'test-id' };
      mockAxiosInstance.request.mockResolvedValue({ data: responseData });

      const client = new NotionClient(mockConfig);
      const result = await client.post('/pages', requestData);

      expect(result).toEqual(responseData);
      expect(mockAxiosInstance.request).toHaveBeenCalledWith({
        method: 'POST',
        url: '/pages',
        timeout: 30000,
        data: requestData,
      });
    });

    it('should make PATCH request with data', async () => {
      const requestData = { archived: true };
      const responseData = { id: 'test-id', archived: true };
      mockAxiosInstance.request.mockResolvedValue({ data: responseData });

      const client = new NotionClient(mockConfig);
      const result = await client.patch('/pages/test-id', requestData);

      expect(result).toEqual(responseData);
      expect(mockAxiosInstance.request).toHaveBeenCalledWith({
        method: 'PATCH',
        url: '/pages/test-id',
        timeout: 30000,
        data: requestData,
      });
    });

    it('should make DELETE request', async () => {
      const responseData = { id: 'test-id', archived: true };
      mockAxiosInstance.request.mockResolvedValue({ data: responseData });

      const client = new NotionClient(mockConfig);
      const result = await client.delete('/blocks/test-id');

      expect(result).toEqual(responseData);
      expect(mockAxiosInstance.request).toHaveBeenCalledWith({
        method: 'DELETE',
        url: '/blocks/test-id',
        timeout: 30000,
      });
    });

    it('should throw NotFoundError for 404 response', async () => {
      const axiosError = {
        isAxiosError: true,
        response: {
          status: 404,
          data: { code: 'object_not_found', message: 'Page not found' },
        },
      };
      mockAxiosInstance.request.mockRejectedValue(axiosError);

      const client = new NotionClient(mockConfig);
      await expect(client.get('/pages/invalid')).rejects.toThrow(NotFoundError);
    });

    it('should throw ValidationError for 400 response', async () => {
      const axiosError = {
        isAxiosError: true,
        response: {
          status: 400,
          data: { code: 'validation_error', message: 'Invalid property' },
        },
      };
      mockAxiosInstance.request.mockRejectedValue(axiosError);

      const client = new NotionClient(mockConfig);
      await expect(client.post('/pages', {})).rejects.toThrow(ValidationError);
    });

    it('should retry on rate limit error', async () => {
      const rateLimitError = {
        isAxiosError: true,
        response: {
          status: 429,
          data: { code: 'rate_limited', message: 'Too many requests' },
          headers: { 'retry-after': '1' },
        },
      };
      const successResponse = { data: { id: 'test-id' } };

      mockAxiosInstance.request
        .mockRejectedValueOnce(rateLimitError)
        .mockResolvedValueOnce(successResponse);

      const client = new NotionClient(mockConfig);
      const result = await client.get('/users/me');

      expect(result).toEqual({ id: 'test-id' });
      expect(mockAxiosInstance.request).toHaveBeenCalledTimes(2);
    });

    it('should throw RateLimitError after max retries', async () => {
      const rateLimitError = {
        isAxiosError: true,
        response: {
          status: 429,
          data: { code: 'rate_limited', message: 'Too many requests' },
          headers: { 'retry-after': '1' },
        },
      };

      mockAxiosInstance.request.mockRejectedValue(rateLimitError);

      const client = new NotionClient(mockConfig);
      await expect(client.request('GET', '/users/me', undefined, { maxRetries: 0 })).rejects.toThrow(
        RateLimitError
      );
    });

    it('should respect custom timeout option', async () => {
      const responseData = { id: 'test-id' };
      mockAxiosInstance.request.mockResolvedValue({ data: responseData });

      const client = new NotionClient(mockConfig);
      await client.get('/users/me', { timeout: 5000 });

      expect(mockAxiosInstance.request).toHaveBeenCalledWith({
        method: 'GET',
        url: '/users/me',
        timeout: 5000,
      });
    });

    it('should not retry on non-retryable errors', async () => {
      const notFoundError = {
        isAxiosError: true,
        response: {
          status: 404,
          data: { code: 'object_not_found', message: 'Not found' },
        },
      };

      mockAxiosInstance.request.mockRejectedValue(notFoundError);

      const client = new NotionClient(mockConfig);
      await expect(client.get('/pages/invalid')).rejects.toThrow(NotFoundError);
      expect(mockAxiosInstance.request).toHaveBeenCalledTimes(1);
    });
  });

  describe('createClient and getClient', () => {
    it('should create and store client instance', () => {
      const client = createClient(mockConfig);
      expect(client).toBeInstanceOf(NotionClient);
      expect(getClient()).toBe(client);
    });
  });
});
