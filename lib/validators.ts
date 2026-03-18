/**
 * Validates that the given phone number is a US number in +1XXXXXXXXXX format
 * (10 digits after the +1 country code).
 */
export function isValidUSNumber(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-().]/g, "");
  return /^\+1[2-9]\d{9}$/.test(cleaned);
}

/**
 * Formats a raw digit string to +1 US format.
 * - If digits start with "1" and have 11 digits total, adds "+"
 * - If digits have exactly 10 digits, prepends "+1"
 * - Otherwise returns as-is with "+" prefix
 */
export function formatUSNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");

  if (digits.length === 11 && digits.startsWith("1")) {
    return `+${digits}`;
  }
  if (digits.length === 10) {
    return `+1${digits}`;
  }
  // Return with +1 prefix if not already formatted
  if (!raw.startsWith("+")) {
    return `+1${digits}`;
  }
  return raw;
}

/**
 * Pretty-formats a phone number for display: +1 (XXX) XXX-XXXX
 */
export function formatForDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) {
    const area = digits.slice(1, 4);
    const prefix = digits.slice(4, 7);
    const line = digits.slice(7);
    return `+1 (${area}) ${prefix}-${line}`;
  }
  if (digits.length === 10) {
    const area = digits.slice(0, 3);
    const prefix = digits.slice(3, 6);
    const line = digits.slice(6);
    return `+1 (${area}) ${prefix}-${line}`;
  }
  return phone;
}
