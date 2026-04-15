import { APIRequestContext } from '@playwright/test';
import { CONFIG, HTTP_STATUS_CODES } from '../config/config';

/**
 * API Client interface for type safety
 */
interface APIResponse {
  statusCode: number;
  body: any;
  headers: { [key: string]: string };
}

/**
 * API Client for handling HTTP requests
 */
export class APIClient {
  private baseUrl: string;
  private request: APIRequestContext;

  constructor(request: APIRequestContext, baseUrl: string = CONFIG.BASE_URL) {
    this.request = request;
    this.baseUrl = baseUrl;
  }

  /**
   * Generic POST request method
   */
  async post(endpoint: string, data: any, headers: any = {}): Promise<APIResponse> {
    try {
      const response = await this.request.post(`${this.baseUrl}${endpoint}`, {
        data,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
      });

      const body = await response.json().catch(() => ({}));

      return {
        statusCode: response.status(),
        body,
        headers: response.headers(),
      };
    } catch (error) {
      throw new Error(`API request failed for endpoint ${endpoint}: ${error}`);
    }
  }

  /**
   * Generic POST request method with form-urlencoded data
   */
  async postFormData(endpoint: string, data: any, headers: any = {}): Promise<APIResponse> {
    try {
      const params = new URLSearchParams();
      Object.keys(data).forEach(key => {
        params.append(key, data[key]);
      });

      const response = await this.request.post(`${this.baseUrl}${endpoint}`, {
        data: params.toString(),
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          ...headers,
        },
      });

      const body = await response.json().catch(() => ({}));

      return {
        statusCode: response.status(),
        body,
        headers: response.headers(),
      };
    } catch (error) {
      throw new Error(`API request failed for endpoint ${endpoint}: ${error}`);
    }
  }

  /**
   * Method to build query URL from data object
   */
  private buildQueryString(data: any): string {
    const params = new URLSearchParams();
    Object.keys(data).forEach(key => {
      params.append(key, data[key]);
    });
    return params.toString();
  }

  /**
   * Generic GET request method with query parameters
   */
  async get(endpoint: string, headers: any = {}, query?: any): Promise<APIResponse> {
    try {
      const url = query ? `${this.baseUrl}${endpoint}?${this.buildQueryString(query)}` : `${this.baseUrl}${endpoint}`;
      
      const response = await this.request.get(url, {
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
      });

      const body = await response.json().catch(() => ({}));

      return {
        statusCode: response.status(),
        body,
        headers: response.headers(),
      };
    } catch (error) {
      throw new Error(`API request failed for endpoint ${endpoint}: ${error}`);
    }
  }

  /**
   * Generic PUT request method
   */
  async put(endpoint: string, data: any, headers: any = {}): Promise<APIResponse> {
    try {
      const response = await this.request.put(`${this.baseUrl}${endpoint}`, {
        data,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
      });

      const body = await response.json().catch(() => ({}));

      return {
        statusCode: response.status(),
        body,
        headers: response.headers(),
      };
    } catch (error) {
      throw new Error(`API request failed for endpoint ${endpoint}: ${error}`);
    }
  }
}
