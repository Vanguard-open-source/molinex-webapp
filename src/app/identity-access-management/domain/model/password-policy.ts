/** BCrypt accepts at most 72 bytes of UTF-8; the backend rejects longer passwords. */
export const MAX_PASSWORD_BYTES = 72;

export const passwordFits = (password: string): boolean =>
  new TextEncoder().encode(password).length <= MAX_PASSWORD_BYTES;
