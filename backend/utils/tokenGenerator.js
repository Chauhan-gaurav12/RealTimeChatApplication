import crypto from 'crypto';

const BASE62_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/**
 * Generate a cryptographically secure, non-guessable base62 token.
 * Default length 10 characters provides > 59 bits of entropy,
 * making brute-forcing impossible while keeping URLs human-friendly.
 */
export const generateSecureToken = (length = 10) => {
  const bytes = crypto.randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += BASE62_CHARS[bytes[i] % BASE62_CHARS.length];
  }
  return result;
};

/**
 * Generate a unique chat room ID (e.g. chat_xxxxxxxxxxxx)
 */
export const generateChatId = () => {
  return 'chat_' + crypto.randomBytes(8).toString('hex');
};
