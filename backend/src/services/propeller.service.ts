import axios, { AxiosInstance } from 'axios';
import { logger } from '../utils/logger';

const PROPELLER_API_URL = process.env.PROPELLER_API_URL || 'https://secure.propellerpowered.co.uk/Admin';
const PROPELLER_CLIENT_ID = process.env.PROPELLER_CLIENT_ID;
const PROPELLER_CLIENT_SECRET = process.env.PROPELLER_CLIENT_SECRET;
const PROPELLER_OAUTH_TOKEN_URL = process.env.PROPELLER_OAUTH_TOKEN_URL || `${PROPELLER_API_URL}/oauth/token`;

export interface PropellerAuthResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  expires_in: number;
  scope?: string;
}

export interface PropellerUser {
  id: string;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

/**
 * Propeller API Client Service
 * Handles OAuth authentication and API requests to Propeller CRM
 */
class PropellerAPIService {
  private apiUrl: string;
  private clientId: string;
  private clientSecret: string;
  private client: AxiosInstance;

  constructor() {
    this.apiUrl = PROPELLER_API_URL;
    this.clientId = PROPELLER_CLIENT_ID || '';
    this.clientSecret = PROPELLER_CLIENT_SECRET || '';

    this.client = axios.create({
      baseURL: this.apiUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        logger.info(`Propeller API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        logger.error('Propeller API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging
    this.client.interceptors.response.use(
      (response) => {
        logger.info(`Propeller API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        logger.error('Propeller API Response Error:', {
          url: error.config?.url,
          status: error.response?.status,
          message: error.message,
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Authenticate with Propeller API using OAuth 2.0
   */
  async authenticate(username: string, password: string): Promise<PropellerAuthResponse> {
    try {
      const response = await axios.post<PropellerAuthResponse>(
        PROPELLER_OAUTH_TOKEN_URL,
        {
          grant_type: 'password',
          client_id: this.clientId,
          client_secret: this.clientSecret,
          username,
          password,
        }
      );

      logger.info('Successfully authenticated with Propeller API');
      return response.data;
    } catch (error: any) {
      logger.error('Propeller authentication failed:', {
        message: error.message,
        response: error.response?.data,
      });
      throw new Error('Failed to authenticate with Propeller API');
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<PropellerAuthResponse> {
    try {
      const response = await axios.post<PropellerAuthResponse>(
        PROPELLER_OAUTH_TOKEN_URL,
        {
          grant_type: 'refresh_token',
          client_id: this.clientId,
          client_secret: this.clientSecret,
          refresh_token: refreshToken,
        }
      );

      logger.info('Successfully refreshed Propeller API token');
      return response.data;
    } catch (error: any) {
      logger.error('Propeller token refresh failed:', error.message);
      throw new Error('Failed to refresh Propeller API token');
    }
  }

  /**
   * Get current user info from Propeller API
   */
  async getCurrentUser(accessToken: string): Promise<PropellerUser> {
    try {
      const response = await this.client.get('/api/user/me', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      return response.data;
    } catch (error: any) {
      logger.error('Failed to get current user from Propeller:', error.message);
      throw new Error('Failed to get user info from Propeller API');
    }
  }

  /**
   * Generic GET request to Propeller API
   */
  async get<T>(endpoint: string, accessToken: string): Promise<T> {
    try {
      const response = await this.client.get<T>(endpoint, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      return response.data;
    } catch (error: any) {
      logger.error(`Propeller GET ${endpoint} failed:`, error.message);
      throw new Error(`Failed to fetch data from Propeller API: ${endpoint}`);
    }
  }

  /**
   * Generic POST request to Propeller API
   */
  async post<T>(endpoint: string, data: any, accessToken: string): Promise<T> {
    try {
      const response = await this.client.post<T>(endpoint, data, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      return response.data;
    } catch (error: any) {
      logger.error(`Propeller POST ${endpoint} failed:`, error.message);
      throw new Error(`Failed to post data to Propeller API: ${endpoint}`);
    }
  }

  /**
   * Generic PUT request to Propeller API
   */
  async put<T>(endpoint: string, data: any, accessToken: string): Promise<T> {
    try {
      const response = await this.client.put<T>(endpoint, data, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      return response.data;
    } catch (error: any) {
      logger.error(`Propeller PUT ${endpoint} failed:`, error.message);
      throw new Error(`Failed to update data in Propeller API: ${endpoint}`);
    }
  }

  /**
   * Generic DELETE request to Propeller API
   */
  async delete<T>(endpoint: string, accessToken: string): Promise<T> {
    try {
      const response = await this.client.delete<T>(endpoint, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      return response.data;
    } catch (error: any) {
      logger.error(`Propeller DELETE ${endpoint} failed:`, error.message);
      throw new Error(`Failed to delete data from Propeller API: ${endpoint}`);
    }
  }

  /**
   * Test connection to Propeller API
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.client.get('/health');
      return true;
    } catch (error) {
      return false;
    }
  }
}

export default new PropellerAPIService();
