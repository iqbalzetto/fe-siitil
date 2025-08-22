import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TokenStorage, TokenData } from '../tokenStorage';

describe('TokenStorage', () => {
  const mockTokenData: TokenData = {
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
    expiresAt: Date.now() + 900000, // 15 minutes from now
    user: {
      id: 1,
      username: 'testuser',
      email: 'test@example.com',
      full_name: 'Test User',
      role: 'Requestor',
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
    },
  };

  beforeEach(() => {
    // Clear all storage
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    TokenStorage.clearTokens();
  });

  describe('storeTokens', () => {
    it('should store tokens in sessionStorage by default', () => {
      TokenStorage.storeTokens(mockTokenData);

      expect(sessionStorage.getItem('siitil_access_token')).toBe(mockTokenData.accessToken);
      expect(sessionStorage.getItem('siitil_refresh_token')).toBe(mockTokenData.refreshToken);
      expect(sessionStorage.getItem('siitil_user')).toBe(JSON.stringify(mockTokenData.user));
      expect(sessionStorage.getItem('siitil_expires_at')).toBe(mockTokenData.expiresAt.toString());
      expect(sessionStorage.getItem('siitil_storage_type')).toBe('sessionStorage');
    });

    it('should store tokens in localStorage when persistent is true', () => {
      TokenStorage.storeTokens(mockTokenData, { persistent: true });

      expect(localStorage.getItem('siitil_access_token')).toBe(mockTokenData.accessToken);
      expect(localStorage.getItem('siitil_refresh_token')).toBe(mockTokenData.refreshToken);
      expect(localStorage.getItem('siitil_user')).toBe(JSON.stringify(mockTokenData.user));
      expect(localStorage.getItem('siitil_expires_at')).toBe(mockTokenData.expiresAt.toString());
      expect(localStorage.getItem('siitil_storage_type')).toBe('localStorage');
    });

    it('should encrypt tokens when encrypt option is true', () => {
      TokenStorage.storeTokens(mockTokenData, { encrypt: true });

      const storedToken = sessionStorage.getItem('siitil_access_token');
      const storedRefreshToken = sessionStorage.getItem('siitil_refresh_token');
      const storedUser = sessionStorage.getItem('siitil_user');

      // Tokens should be encrypted (different from original)
      expect(storedToken).not.toBe(mockTokenData.accessToken);
      expect(storedRefreshToken).not.toBe(mockTokenData.refreshToken);
      expect(storedUser).not.toBe(JSON.stringify(mockTokenData.user));

      // But should be decryptable
      expect(storedToken).toBeTruthy();
      expect(storedRefreshToken).toBeTruthy();
      expect(storedUser).toBeTruthy();
    });

    it('should clear tokens from other storage when storing', () => {
      // First store in localStorage
      TokenStorage.storeTokens(mockTokenData, { persistent: true });
      expect(localStorage.getItem('siitil_access_token')).toBeTruthy();

      // Then store in sessionStorage
      TokenStorage.storeTokens(mockTokenData, { persistent: false });
      expect(sessionStorage.getItem('siitil_access_token')).toBeTruthy();
      expect(localStorage.getItem('siitil_access_token')).toBeNull();
    });
  });

  describe('getTokens', () => {
    it('should retrieve stored tokens correctly', () => {
      TokenStorage.storeTokens(mockTokenData);

      const retrievedTokens = TokenStorage.getTokens();

      expect(retrievedTokens).toEqual(mockTokenData);
    });

    it('should return null when no tokens are stored', () => {
      const retrievedTokens = TokenStorage.getTokens();
      expect(retrievedTokens).toBeNull();
    });

    it('should decrypt tokens when encrypted flag is true', () => {
      TokenStorage.storeTokens(mockTokenData, { encrypt: true });

      const retrievedTokens = TokenStorage.getTokens(true);

      expect(retrievedTokens).toEqual(mockTokenData);
    });

    it('should handle corrupted data gracefully', () => {
      // Store invalid JSON
      sessionStorage.setItem('siitil_access_token', 'valid-token');
      sessionStorage.setItem('siitil_refresh_token', 'valid-refresh');
      sessionStorage.setItem('siitil_user', 'invalid-json');
      sessionStorage.setItem('siitil_expires_at', mockTokenData.expiresAt.toString());

      const retrievedTokens = TokenStorage.getTokens();
      expect(retrievedTokens).toBeNull();
    });
  });

  describe('getAccessToken', () => {
    it('should retrieve access token correctly', () => {
      TokenStorage.storeTokens(mockTokenData);

      const token = TokenStorage.getAccessToken();
      expect(token).toBe(mockTokenData.accessToken);
    });

    it('should return null when no token is stored', () => {
      const token = TokenStorage.getAccessToken();
      expect(token).toBeNull();
    });
  });

  describe('getRefreshToken', () => {
    it('should retrieve refresh token correctly', () => {
      TokenStorage.storeTokens(mockTokenData);

      const token = TokenStorage.getRefreshToken();
      expect(token).toBe(mockTokenData.refreshToken);
    });

    it('should return null when no token is stored', () => {
      const token = TokenStorage.getRefreshToken();
      expect(token).toBeNull();
    });
  });

  describe('getUser', () => {
    it('should retrieve user data correctly', () => {
      TokenStorage.storeTokens(mockTokenData);

      const user = TokenStorage.getUser();
      expect(user).toEqual(mockTokenData.user);
    });

    it('should return null when no user data is stored', () => {
      const user = TokenStorage.getUser();
      expect(user).toBeNull();
    });
  });

  describe('hasTokens', () => {
    it('should return true when tokens are stored', () => {
      TokenStorage.storeTokens(mockTokenData);
      expect(TokenStorage.hasTokens()).toBe(true);
    });

    it('should return false when no tokens are stored', () => {
      expect(TokenStorage.hasTokens()).toBe(false);
    });

    it('should return false when only access token is stored', () => {
      sessionStorage.setItem('siitil_access_token', 'token');
      expect(TokenStorage.hasTokens()).toBe(false);
    });
  });

  describe('areTokensExpired', () => {
    it('should return false for non-expired tokens', () => {
      const futureTime = Date.now() + 900000; // 15 minutes from now
      const tokenData = { ...mockTokenData, expiresAt: futureTime };
      
      TokenStorage.storeTokens(tokenData);
      expect(TokenStorage.areTokensExpired()).toBe(false);
    });

    it('should return true for expired tokens', () => {
      const pastTime = Date.now() - 900000; // 15 minutes ago
      const tokenData = { ...mockTokenData, expiresAt: pastTime };
      
      TokenStorage.storeTokens(tokenData);
      expect(TokenStorage.areTokensExpired()).toBe(true);
    });

    it('should return true when no expiration time is stored', () => {
      sessionStorage.setItem('siitil_access_token', 'token');
      sessionStorage.setItem('siitil_refresh_token', 'refresh');
      // No expires_at stored
      
      expect(TokenStorage.areTokensExpired()).toBe(true);
    });
  });

  describe('willExpireSoon', () => {
    it('should return true for tokens expiring within threshold', () => {
      const soonTime = Date.now() + 240000; // 4 minutes from now
      const tokenData = { ...mockTokenData, expiresAt: soonTime };
      
      TokenStorage.storeTokens(tokenData);
      expect(TokenStorage.willExpireSoon(5)).toBe(true);
    });

    it('should return false for tokens expiring after threshold', () => {
      const laterTime = Date.now() + 600000; // 10 minutes from now
      const tokenData = { ...mockTokenData, expiresAt: laterTime };
      
      TokenStorage.storeTokens(tokenData);
      expect(TokenStorage.willExpireSoon(5)).toBe(false);
    });

    it('should use default threshold of 5 minutes', () => {
      const soonTime = Date.now() + 240000; // 4 minutes from now
      const tokenData = { ...mockTokenData, expiresAt: soonTime };
      
      TokenStorage.storeTokens(tokenData);
      expect(TokenStorage.willExpireSoon()).toBe(true);
    });
  });

  describe('updateTokens', () => {
    it('should update existing tokens', () => {
      TokenStorage.storeTokens(mockTokenData);

      const newAccessToken = 'new-access-token';
      const newRefreshToken = 'new-refresh-token';
      const newExpiresAt = Date.now() + 1800000; // 30 minutes from now

      TokenStorage.updateTokens(newAccessToken, newRefreshToken, newExpiresAt);

      expect(TokenStorage.getAccessToken()).toBe(newAccessToken);
      expect(TokenStorage.getRefreshToken()).toBe(newRefreshToken);
      
      const tokens = TokenStorage.getTokens();
      expect(tokens?.expiresAt).toBe(newExpiresAt);
    });
  });

  describe('clearTokens', () => {
    it('should clear all tokens from both storages', () => {
      // Store in both storages
      localStorage.setItem('siitil_access_token', 'token1');
      sessionStorage.setItem('siitil_access_token', 'token2');

      TokenStorage.clearTokens();

      expect(localStorage.getItem('siitil_access_token')).toBeNull();
      expect(sessionStorage.getItem('siitil_access_token')).toBeNull();
      expect(TokenStorage.hasTokens()).toBe(false);
    });
  });

  describe('getStorageInfo', () => {
    it('should return correct storage info when tokens are stored', () => {
      TokenStorage.storeTokens(mockTokenData, { persistent: true });

      const info = TokenStorage.getStorageInfo();

      expect(info.hasTokens).toBe(true);
      expect(info.storageType).toBe('localStorage');
      expect(info.isExpired).toBe(false);
      expect(info.willExpireSoon).toBe(false);
      expect(info.expiresAt).toBeInstanceOf(Date);
    });

    it('should return correct info when no tokens are stored', () => {
      const info = TokenStorage.getStorageInfo();

      expect(info.hasTokens).toBe(false);
      expect(info.storageType).toBe('none');
      expect(info.isExpired).toBe(true);
      expect(info.willExpireSoon).toBe(true);
      expect(info.expiresAt).toBeNull();
    });
  });

  describe('encryption/decryption', () => {
    it('should encrypt and decrypt data correctly', () => {
      const originalData = 'test-data-123';
      
      // Access private methods through any casting for testing
      const encrypted = (TokenStorage as any).encrypt(originalData);
      const decrypted = (TokenStorage as any).decrypt(encrypted);

      expect(encrypted).not.toBe(originalData);
      expect(decrypted).toBe(originalData);
    });

    it('should handle encryption errors gracefully', () => {
      // Mock btoa to throw an error
      const originalBtoa = global.btoa;
      global.btoa = vi.fn().mockImplementation(() => {
        throw new Error('Encoding failed');
      });

      const result = (TokenStorage as any).encrypt('test-data');
      expect(result).toBe('test-data'); // Should return original data

      // Restore btoa
      global.btoa = originalBtoa;
    });

    it('should handle decryption errors gracefully', () => {
      // Mock atob to throw an error
      const originalAtob = global.atob;
      global.atob = vi.fn().mockImplementation(() => {
        throw new Error('Decoding failed');
      });

      const result = (TokenStorage as any).decrypt('encrypted-data');
      expect(result).toBe('encrypted-data'); // Should return original data

      // Restore atob
      global.atob = originalAtob;
    });
  });
});