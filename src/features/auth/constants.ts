// Constants for validation limits
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
/**
 * RFC 5321 forward-path limit. `email()` does not bound length and
 * `users.email` is unbounded `text`, so this is the only guard there is.
 */
export const MAX_EMAIL_LENGTH = 254;
export const MAX_NAME_LENGTH = 100;
export const MIN_NAME_LENGTH = 1;
