const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 40;
const NAME_MAX_WORDS = 4;
const NAME_MAX_WORD_LENGTH = 20;
const NAME_PATTERN = /^[\p{L}][\p{L}\s.'-]*$/u;

/**
 * Collapse redundant whitespace and trim a user's full name.
 * @param {string} rawName
 * @returns {string}
 */
const normalizeName = (rawName = '') => String(rawName).trim().replace(/\s+/g, ' ');

/**
 * Validate a user's full name against length, word count, and character rules.
 * @param {string} rawName
 * @returns {{ valid: boolean, normalized: string, error: string | null }}
 */
const validateName = (rawName) => {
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

module.exports = {
  NAME_MIN_LENGTH,
  NAME_MAX_LENGTH,
  NAME_MAX_WORDS,
  NAME_MAX_WORD_LENGTH,
  normalizeName,
  validateName,
};
