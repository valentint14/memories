/** Tokenul din linkul mementoului de activare: 22 de caractere base64url (128 de biți). */
export function isReminderToken(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{22}$/.test(value);
}
