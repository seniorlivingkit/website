/**
 * Checks that a phone number could be real, and writes it one way: (512) 555-0142.
 * Undefined if it could not be. US and Canadian numbers need no country code; others need a + and theirs.
 */
export function formatPhone(input: string): string | undefined {
  const [, number, extension] = /^(.*?)(?:\s*(?:ext\.?|extension|x|#)\s*(\d{1,6}))?$/i.exec(input.trim()) ?? [];
  if (!number || !/^\+?[\d\s().\-/]+$/.test(number)) return;
  const digits = number.replace(/\D/g, '');
  const end = extension ? ` ext. ${extension}` : '';

  if (number.startsWith('+') && !digits.startsWith('1')) return /^[2-9]\d{7,14}$/.test(digits) ? `+${digits}${end}` : undefined;
  // Neither the area code nor the next three digits can start with 0 or 1, or be a service code such as 911.
  const [, area, exchange, line] = /^1?((?!.11)[2-9]\d\d)((?!.11)[2-9]\d\d)(\d{4})$/.exec(digits) ?? [];
  if (!area || /^(\d)\1+$/.test(area + exchange + line)) return;
  return `(${area}) ${exchange}-${line}${end}`;
}
