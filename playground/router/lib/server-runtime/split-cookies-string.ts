// Vendored from `set-cookie-parser` (MIT) to avoid an external runtime
// dependency. Splits a combined `Set-Cookie` header string into individual
// cookie strings, correctly handling commas inside cookie attributes (e.g.
// `Expires`). Source: https://github.com/nfriedly/set-cookie-parser
export function splitCookiesString(cookiesString: string | string[]): string[] {
  if (Array.isArray(cookiesString)) {
    return cookiesString;
  }
  if (typeof cookiesString !== "string") {
    return [];
  }

  const str = cookiesString;
  let cookiesStrings: string[] = [];
  let pos = 0;
  let start: number;
  let ch: string;
  let lastComma: number;
  let nextStart: number;
  let cookiesSeparatorFound: boolean;

  function skipWhitespace() {
    while (pos < str.length && /\s/.test(str.charAt(pos))) {
      pos += 1;
    }
    return pos < str.length;
  }

  function notSpecialChar() {
    ch = str.charAt(pos);
    return ch !== "=" && ch !== ";" && ch !== ",";
  }

  while (pos < str.length) {
    start = pos;
    cookiesSeparatorFound = false;

    while (skipWhitespace()) {
      ch = str.charAt(pos);
      if (ch === ",") {
        // ',' is a cookie separator if we have later first '=', not ';' or ','
        lastComma = pos;
        pos += 1;

        skipWhitespace();
        nextStart = pos;

        while (pos < str.length && notSpecialChar()) {
          pos += 1;
        }

        // currently special character
        if (pos < str.length && str.charAt(pos) === "=") {
          // we found cookies separator
          cookiesSeparatorFound = true;
          // pos is inside the next cookie, so back up and return it.
          pos = nextStart;
          cookiesStrings.push(str.substring(start, lastComma));
          start = pos;
        } else {
          // in param ',' or param separator ';',
          // we continue from that comma
          pos = lastComma + 1;
        }
      } else {
        pos += 1;
      }
    }

    if (!cookiesSeparatorFound || pos >= str.length) {
      cookiesStrings.push(str.substring(start, str.length));
    }
  }

  return cookiesStrings;
}
