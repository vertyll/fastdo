/** A part of a text: plain words, or what a link leads to. */
export type TextSegment =
  | { kind: 'text'; text: string; at: number }
  | { kind: 'email'; email: string; at: number }
  | { kind: 'url'; url: string; at: number };

const ADDRESS = /https?:\/\/[^\s<>"']+/gi;
const CLOSING = /[.,;:!?)\]}]/;

const LOCAL_PART = /[\w.+-]/;
const DOMAIN = /[\w.-]/;
const WORD = /\w/;

function emailAround(text: string, at: number, from: number): { start: number; end: number } | undefined {
  let start = at;
  while (start > from && LOCAL_PART.test(text.charAt(start - 1))) {
    start--;
  }
  let end = at + 1;
  while (end < text.length && DOMAIN.test(text.charAt(end))) {
    end++;
  }
  while (end > at + 1 && !WORD.test(text.charAt(end - 1))) {
    end--;
  }
  return start < at && end > at + 1 ? { start, end } : undefined;
}

/** An address without the punctuation of the sentence it ends; a bracket stays when the address opened it. */
function trimmed(address: string): string {
  let end = address.length;
  while (CLOSING.test(address.charAt(end - 1)) && !closesOwnBracket(address.slice(0, end))) {
    end--;
  }
  return address.slice(0, end);
}

function closesOwnBracket(address: string): boolean {
  return address.endsWith(')') && address.split('(').length === address.split(')').length;
}

/** A text in parts, with the web and email addresses in it apart, so that they can be links. */
export function splitLinks(text: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(ADDRESS)) {
    const url = trimmed(match[0]);
    if (URL.canParse(url)) {
      segments.push(...splitEmails(text.slice(last, match.index), last), { kind: 'url', url, at: match.index });
      last = match.index + url.length;
    }
  }
  return [...segments, ...splitEmails(text.slice(last), last)];
}

function splitEmails(text: string, offset: number): TextSegment[] {
  const segments: TextSegment[] = [];
  let last = 0;
  for (let at = text.indexOf('@'); at !== -1; at = text.indexOf('@', Math.max(at + 1, last))) {
    const email = emailAround(text, at, last);
    if (email === undefined) {
      continue;
    }
    if (email.start > last) {
      segments.push({ kind: 'text', text: text.slice(last, email.start), at: offset + last });
    }
    segments.push({ kind: 'email', email: text.slice(email.start, email.end), at: offset + email.start });
    last = email.end;
  }
  if (last < text.length) {
    segments.push({ kind: 'text', text: text.slice(last), at: offset + last });
  }
  return segments;
}
