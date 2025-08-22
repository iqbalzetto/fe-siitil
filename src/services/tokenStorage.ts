/**
 * Secure Token Storage Service
 * Provides secure storage for authentication tokens with optional encryption
 */

export interface TokenData {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: any;
}

export interface StorageOptions {
  encrypt?: boolean;
  persistent?: boolean; // true = localStorage, false = sessionStorage
}

export class TokenStorage {
  private static readonly ACCESS_TOKEN_KEY = 'siitil_access_token';
  private static readonly REFRESH_TOKEN_KEY = 'siitil_refresh_token';
  private static readonly USER_KEY = 'siitil_user';
  private static readonly EXPIRES_AT_KEY = 'siitil_expires_at';
  private static readonly STORAGE_TYPE_KEY = 'siitil_storage_type';

  /**
   * Simple encryption/decryption using base64 encoding
   * Note: This is basic obfuscation, not cryptographically secure
   * For production, consider using Web Crypto API or a proper encryption library
   */
  private static encrypt(data: string): string {
    try {
      // Simple base64 encoding with some obfuscation
      const encoded = btoa(data);
      return encoded.split('').reverse().join('');
    } catch (error) {
      console.warn('Encryption failed, storing as plain text:', error);
      return data;
    }
  }

  private static decrypt(encryptedData: string): string {
    try {
      // Reverse the obfuscation
      const reversed = encryptedData.split('').reverse().join('');
      return atob(reversed);
    } catch (error) {
      console.warn('Decryption failed, returning as is:', error);
      return encryptedData;
    }
  }

  /**
   * Get the appropriate storage based on persistence setting
   */
  private static getStorage(persistent: boolean): Storage {
    return persistent ? localStorage : sessionStorage;
  }

  /**
   * Determine which storage is currently being used
   */
  private static getCurrentStorage(): Storage {
    const storageType = localStorage.getItem(this.STORAGE_TYPE_KEY) || 
                       sessionStorage.getItem(this.STORAGE_TYPE_KEY);
    
    if (storageType === 'localStorage') {
      return localStorage;
    } else if (storageType === 'sessionStorage') {
      return sessionStorage;
    }
    
    // Check which storage has the token
    if (localStorage.getItem(this.ACCESS_TOKEN_KEY)) {
      return localStorage;
    }
    
    return sessionStorage;
  }

  /**
   * Store token data securely
   */
  static storeTokens(tokenData: TokenData, options: StorageOptions = {}): void {
    const { encrypt = false, persistent = false } = options;
    const storage = this.getStorage(persistent);
    
    try {
      // Store which storage type we're using
      storage.setItem(this.STORAGE_TYPE_KEY, persistent ? 'localStorage' : 'sessionStorage');
      
      // Prepare data for storage
      const accessToken = encrypt ? this.encrypt(tokenData.accessToken) : tokenData.accessToken;
      const refreshToken = encrypt ? this.encrypt(tokenData.refreshToken) : tokenData.refreshToken;
      const userData = encrypt ? this.encrypt(JSON.stringify(tokenData.user)) : JSON.stringify(tokenData.user);
      
      // Store tokens and user data
      storage.setItem(this.ACCESS_TOKEN_KEY, accessToken);
      storage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
      storage.setItem(this.USER_KEY, userData);
      storage.setItem(this.EXPIRES_AT_KEY, tokenData.expiresAt.toString());
      
      // Clear from the other storage to avoid conflicts
      const otherStorage = this.getStorage(!persistent);
      this.clearFromStorage(otherStorage);
      
    } catch (error) {
      console.error('Failed to store tokens:', error);
      throw new Error('Token storage failed');
    }
  }

  /**
   * Retrieve stored tokens
   */
  static getTokens(encrypted: boolean = false): TokenData | null {
    try {
      const storage = this.getCurrentStorage();
      
      const accessToken = storage.getItem(this.ACCESS_TOKEN_KEY);
      const refreshToken = storage.getItem(this.REFRESH_TOKEN_KEY);
      const userData = storage.getItem(this.USER_KEY);
      const expiresAt = storage.getItem(this.EXPIRES_AT_KEY);
      
      if (!accessToken || !refreshToken || !userData || !expiresAt) {
        return null;
      }
      
      // Decrypt if needed
      const decryptedAccessToken = encrypted ? this.decrypt(accessToken) : accessToken;
      const decryptedRefreshToken = encrypted ? this.decrypt(refreshToken) : refreshToken;
      const decryptedUserData = encrypted ? this.decrypt(userData) : userData;
      
      return {
        accessToken: decryptedAccessToken,
        refreshToken: decryptedRefreshToken,
        user: JSON.parse(decryptedUserData),
        expiresAt: parseInt(expiresAt, 10),
      };
    } catch (error) {
      console.error('Failed to retrieve tokens:', error);
      return null;
    }
  }

  /**
   * Get only the access token
   */
  static getAccessToken(encrypted: boolean = false): string | null {
    try {
      const storage = this.getCurrentStorage();
      const token = storage.getItem(this.ACCESS_TOKEN_KEY);
      
      if (!token) return null;
      
      return encrypted ? this.decrypt(token) : token;
    } catch (error) {
      console.error('Failed to retrieve access token:', error);
      return null;
    }
  }

  /**
   * Get only the refresh token
   */
  static getRefreshToken(encrypted: boolean = false): string | null {
    try {
      const storage = this.getCurrentStorage();
      const token = storage.getItem(this.REFRESH_TOKEN_KEY);
      
      if (!token) return null;
      
      return encrypted ? this.decrypt(token) : token;
    } catch (error) {
      console.error('Failed to retrieve refresh token:', error);
      return null;
    }
  }

  /**
   * Get stored user data
   */
  static getUser(encrypted: boolean = false): any | null {
    try {
      const storage = this.getCurrentStorage();
      const userData = storage.getItem(this.USER_KEY);
      
      if (!userData) return null;
      
      const decryptedData = encrypted ? this.decrypt(userData) : userData;
      return JSON.parse(decryptedData);
    } catch (error) {
      console.error('Failed to retrieve user data:', error);
      return null;
    }
  }

  /**
   * Check if tokens are stored
   */
  static hasTokens(): boolean {
    const storage = this.getCurrentStorage();
    return !!(storage.getItem(this.ACCESS_TOKEN_KEY) && storage.getItem(this.REFRESH_TOKEN_KEY));
  }

  /**
   * Check if tokens are expired
   */
  static areTokensExpired(): boolean {
    try {
      const storage = this.getCurrentStorage();
      const expiresAt = storage.getItem(this.EXPIRES_AT_KEY);
      
      if (!expiresAt) return true;
      
      const expirationTime = parseInt(expiresAt, 10);
      const currentTime = Date.now();
      
      return currentTime >= expirationTime;
    } catch (error) {
      console.error('Failed to check token expiration:', error);
      return true;
    }
  }

  /**
   * Check if tokens will expire soon (within specified minutes)
   */
  static willExpireSoon(minutes: number = 5): boolean {
    try {
      const storage = this.getCurrentStorage();
      const expiresAt = storage.getItem(this.EXPIRES_AT_KEY);
      
      if (!expiresAt) return true;
      
      const expirationTime = parseInt(expiresAt, 10);
      const currentTime = Date.now();
      const warningTime = minutes * 60 * 1000; // Convert to milliseconds
      
      return (expirationTime - currentTime) <= warningTime;
    } catch (error) {
      console.error('Failed to check token expiration warning:', error);
      return true;
    }
  }

  /**
   * Update stored tokens (for refresh scenarios)
   */
  static updateTokens(accessToken: string, refreshToken: string, expiresAt: number, encrypted: boolean = false): void {
    try {
      const storage = this.getCurrentStorage();
      
      const tokenToStore = encrypted ? this.encrypt(accessToken) : accessToken;
      const refreshToStore = encrypted ? this.encrypt(refreshToken) : refreshToken;
      
      storage.setItem(this.ACCESS_TOKEN_KEY, tokenToStore);
      storage.setItem(this.REFRESH_TOKEN_KEY, refreshToStore);
      storage.setItem(this.EXPIRES_AT_KEY, expiresAt.toString());
    } catch (error) {
      console.error('Failed to update tokens:', error);
      throw new Error('Token update failed');
    }
  }

  /**
   * Clear tokens from specific storage
   */
  private static clearFromStorage(storage: Storage): void {
    storage.removeItem(this.ACCESS_TOKEN_KEY);
    storage.removeItem(this.REFRESH_TOKEN_KEY);
    storage.removeItem(this.USER_KEY);
    storage.removeItem(this.EXPIRES_AT_KEY);
    storage.removeItem(this.STORAGE_TYPE_KEY);
  }

  /**
   * Clear all stored tokens and user data
   */
  static clearTokens(): void {
    try {
      // Clear from both storages to be safe
      this.clearFromStorage(localStorage);
      this.clearFromStorage(sessionStorage);
    } catch (error) {
      console.error('Failed to clear tokens:', error);
    }
  }

  /**
   * Get storage information for debugging
   */
  static getStorageInfo(): {
    hasTokens: boolean;
    storageType: 'localStorage' | 'sessionStorage' | 'none';
    isExpired: boolean;
    willExpireSoon: boolean;
    expiresAt: Date | null;
  } {
    const hasTokens = this.hasTokens();
    let storageType: 'localStorage' | 'sessionStorage' | 'none' = 'none';
    
    if (hasTokens) {
      if (localStorage.getItem(this.ACCESS_TOKEN_KEY)) {
        storageType = 'localStorage';
      } else if (sessionStorage.getItem(this.ACCESS_TOKEN_KEY)) {
        storageType = 'sessionStorage';
      }
    }
    
    const isExpired = this.areTokensExpired();
    const willExpireSoon = this.willExpireSoon();
    
    let expiresAt: Date | null = null;
    try {
      const storage = this.getCurrentStorage();
      const expiresAtStr = storage.getItem(this.EXPIRES_AT_KEY);
      if (expiresAtStr) {
        expiresAt = new Date(parseInt(expiresAtStr, 10));
      }
    } catch (error) {
      // Ignore error
    }
    
    return {
      hasTokens,
      storageType,
      isExpired,
      willExpireSoon,
      expiresAt,
    };
  }
}