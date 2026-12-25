// Checks shared by the forms in the browser and the route that sends them (src/app/api/send/route.ts), so both
// agree on what counts as valid. Plain functions: no "use client", so the server can call them too.

// Turns "@brand", "brand" or a profile link (instagram.com/brand/?hl=en) into "brand". Returns null when what's
// left isn't a possible Instagram username: letters, numbers and underscores, with single dots between them, up to 30. (A
// link to a post, a reel or a story doesn't say whose it is, so it's left as it is and isn't one.)
export function normalizeHandle(input: string): string | null {
  let s = input.trim();
  const url = s.match(/instagram\.com\/(?!(?:p|reels?|tv|s|stories|share|explore|direct|accounts)(?:[/?#]|$))([^/?#\s]+)/i);
  if (url) s = url[1];
  s = s.replace(/^@+/, "").replace(/\/+$/, "");
  return /^(?=.{1,30}$)\w+(?:\.\w+)*$/.test(s) ? s.toLowerCase() : null;
}

// Something, an "@" and a domain, with single dots between their parts. What gets copied along with an address (brackets,
// "mailto:", a comma or a full stop after it) isn't part of one: the email service would turn it down, and an answer would
// never arrive.
export const isEmail = (s: string) => /^(?!\.|.*\.[.@])[^\s@<>()[\]\\,;:"]+@(?:[\p{L}\p{M}\p{N}-]+\.)+[\p{L}\p{M}\p{N}-]{2,}$/u.test(s.trim());

// The longest each free-text field may be, and the most Library pieces a brief can carry. The inputs stop at these, and the
// server trims to them.
export const LIMITS = { name: 120, email: 200, brand: 160, link: 300, message: 5000, roleLink: 1000, pieces: 12 } as const;
