import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import { Config } from '../utils/config.js';
import {
  NotionApiError,
  RateLimitError,
  parseApiError,
  isRetryableError,
} from './errors.js';

const NOTION_API_BASE_URL = 'https://api.notion.com/v1';
const NOTION_API_VERSION = '2022-06-28';
const DEFAULT_TIMEOUT = 30000;
const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 1000;

export interface RequestOptions {
  timeout?: number;
  maxRetries?: number;
}

export class NotionClient {
  private readonly axios: AxiosInstance;
  private readonly debug: boolean;

  constructor(config: Config) {
    this.debug = config.debug;
    this.axios = axios.create({
      baseURL: NOTION_API_BASE_URL,
      timeout: DEFAULT_TIMEOUT,
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Notion-Version': NOTION_API_VERSION,
        'Content-Type': 'application/json',
      },
    });

    if (this.debug) {
      this.setupDebugInterceptors();
    }
  }

  private setupDebugInterceptors(): void {
    this.axios.interceptors.request.use((config) => {
      console.error(`[DEBUG] ${config.method?.toUpperCase()} ${config.url}`);
      if (config.data) {
        console.error('[DEBUG] Request body:', JSON.stringify(config.data, null, 2));
      }
      return config;
    });

    this.axios.interceptors.response.use(
      (response) => {
        console.error(`[DEBUG] Response status: ${response.status}`);
        return response;
      },
      (error: AxiosError) => {
        console.error(`[DEBUG] Error status: ${error.response?.status}`);
        console.error('[DEBUG] Error data:', error.response?.data);
        return Promise.reject(error);
      }
    );
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private getRetryDelay(attempt: number, retryAfter?: number): number {
    if (retryAfter) {
      return retryAfter * 1000;
    }
    return INITIAL_RETRY_DELAY * Math.pow(2, attempt);
  }

  async request<T>(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    path: string,
    data?: unknown,
    options: RequestOptions = {}
  ): Promise<T> {
    const maxRetries = options.maxRetries ?? MAX_RETRIES;
    let lastError: NotionApiError | undefined;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const config: AxiosRequestConfig = {
          method,
          url: path,
          timeout: options.timeout ?? DEFAULT_TIMEOUT,
        };

        if (data && (method === 'POST' || method === 'PATCH')) {
          config.data = data;
        }

        const response = await this.axios.request<T>(config);
        return response.data;
      } catch (error) {
        if (!axios.isAxiosError(error)) {
          throw error;
        }

        const axiosError = error as AxiosError;
        const status = axiosError.response?.status ?? 0;
        const responseData = axiosError.response?.data;
        const retryAfterHeader = axiosError.response?.headers?.['retry-after'];
        const retryAfter = retryAfterHeader ? parseInt(retryAfterHeader as string, 10) : undefined;

        const apiError = parseApiError(status, responseData, retryAfter);
        lastError = apiError;

        if (attempt < maxRetries && isRetryableError(apiError)) {
          const delay = this.getRetryDelay(
            attempt,
            apiError instanceof RateLimitError ? apiError.retryAfter : undefined
          );

          if (this.debug) {
            console.error(
              `[DEBUG] Retrying request (attempt ${attempt + 1}/${maxRetries}) after ${delay}ms`
            );
          }

          await this.sleep(delay);
          continue;
        }

        throw apiError;
      }
    }

    throw lastError ?? new NotionApiError(0, 'unknown', 'Request failed after retries');
  }

  async get<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('GET', path, undefined, options);
  }

  async post<T>(path: string, data?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>('POST', path, data, options);
  }

  async patch<T>(path: string, data?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>('PATCH', path, data, options);
  }

  async delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('DELETE', path, undefined, options);
  }
}

let clientInstance: NotionClient | null = null;

export function createClient(config: Config): NotionClient {
  clientInstance = new NotionClient(config);
  return clientInstance;
}

export function getClient(): NotionClient {
  if (!clientInstance) {
    throw new Error('NotionClient not initialized. Call createClient() first.');
  }
  return clientInstance;
}
