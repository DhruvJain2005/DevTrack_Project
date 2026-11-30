export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 40;
export const NAME_MAX_WORDS = 4;
export const NAME_MAX_WORD_LENGTH = 20;
const NAME_PATTERN = /^[\p{L}][\p{L}\s.'-]*$/u;

/**
 * Collapse redundant whitespace and trim a user's full name.
 */
export const normalizeName = (rawName = '') => String(rawName).trim().replace(/\s+/g, ' ');

/**
 * Validate a user's full name against length, word count, and character rules.
 */
export const validateName = (rawName) => {
  const normalized = normalizeName(rawName);

  if (!normalized) {
    return { valid: false, normalized, error: 'Name is required' };
  }
  if (normalized.length < NAME_MIN_LENGTH || normalized.length > NAME_MAX_LENGTH) {
    return {
      valid: false,
      normalized,
      error: `Name must be between ${NAME_MIN_LENGTH} and ${NAME_MAX_LENGTH} characters`,
    };
  }
  if (!NAME_PATTERN.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Name can only contain letters, spaces, dots, hyphens, and apostrophes',
    };
  }

  const words = normalized.split(' ');
  if (words.length > NAME_MAX_WORDS) {
    return {
      valid: false,
      normalized,
      error: `Name cannot exceed ${NAME_MAX_WORDS} words`,
    };
  }
  if (words.some((word) => word.length > NAME_MAX_WORD_LENGTH)) {
    return {
      valid: false,
      normalized,
      error: `Each word in name cannot exceed ${NAME_MAX_WORD_LENGTH} characters`,
    };
  }

  return { valid: true, normalized, error: null };
};

/**
 * Return a safe, compact first name for greeting banners even for legacy records.
 */
export const getDisplayFirstName = (rawName, maxChars = 20) => {
  const normalized = normalizeName(rawName);
  if (!normalized) return 'there';
  const firstWord = normalized.split(' ')[0];
  return firstWord.length > maxChars ? `${firstWord.slice(0, maxChars)}...` : firstWord;
};
