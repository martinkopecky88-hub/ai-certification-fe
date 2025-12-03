import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  generateRandomString,
  generateCodeChallenge,
  exchangeCodeForToken,
  fetchAuthenticatedUser,
  validateToken
} from './authApi';
import { AuthError } from '@types';

describe('authApi', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('generateRandomString', () => {
    it('generates string of specified length', () => {
      const result = generateRandomString(32);
      expect(result).toHaveLength(32);
    });

    it('generates different strings each time', () => {
      const str1 = generateRandomString(32);
      const str2 = generateRandomString(32);
      expect(str1).not.toBe(str2);
    });
  });

  describe('generateCodeChallenge', () => {
    it('generates valid base64 URL encoded hash', async () => {
      const verifier = 'test_verifier_12345678901234567890';
      const challenge = await generateCodeChallenge(verifier);

      expect(challenge).toBeTruthy();
      expect(challenge).not.toContain('+');
      expect(challenge).not.toContain('/');
      expect(challenge).not.toContain('=');
    });
  });

  describe('exchangeCodeForToken', () => {
    beforeEach(() => {
      sessionStorage.setItem('oauth_state', 'valid_state');
      sessionStorage.setItem('oauth_code_verifier', 'test_verifier');
    });

    it('exchanges code for token successfully', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          access_token: 'gho_test_token',
          token_type: 'bearer',
          scope: 'user',
        }),
      } as Response);

      const token = await exchangeCodeForToken('test_code', 'valid_state');

      expect(token).toBe('gho_test_token');
      expect(sessionStorage.getItem('oauth_state')).toBeNull();
      expect(sessionStorage.getItem('oauth_code_verifier')).toBeNull();
    });

    it('throws AuthError on invalid state', async () => {
      await expect(
        exchangeCodeForToken('test_code', 'invalid_state')
      ).rejects.toThrow(AuthError);

      await expect(
        exchangeCodeForToken('test_code', 'invalid_state')
      ).rejects.toThrow('Invalid state parameter');
    });

    it('throws AuthError when verifier missing', async () => {
      sessionStorage.removeItem('oauth_code_verifier');

      await expect(
        exchangeCodeForToken('test_code', 'valid_state')
      ).rejects.toThrow('Code verifier not found');
    });
  });

  describe('fetchAuthenticatedUser', () => {
    const mockUser = {
      id: 123,
      login: 'testuser',
      avatar_url: 'https://avatar.url',
      name: 'Test User',
      email: 'test@example.com',
    };

    it('fetches user successfully', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser,
      } as Response);

      const user = await fetchAuthenticatedUser('test_token');

      expect(user).toEqual(mockUser);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/user'),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer test_token',
          }),
        })
      );
    });

    it('throws AuthError on 401', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 401,
      } as Response);

      await expect(
        fetchAuthenticatedUser('invalid_token')
      ).rejects.toThrow('Access token is invalid or expired');
    });
  });

  describe('validateToken', () => {
    it('returns true for valid token', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 123 }),
      } as Response);

      const isValid = await validateToken('valid_token');
      expect(isValid).toBe(true);
    });

    it('returns false for invalid token', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 401,
      } as Response);

      const isValid = await validateToken('invalid_token');
      expect(isValid).toBe(false);
    });
  });
});
