export type ChatIntent =
  | { type: "under_price"; maxPricePence: number }
  | { type: "make"; term: string }
  | { type: "cheapest" }
  | { type: "unknown" };

const CHEAPEST_RE = /cheapest/i;
const UNDER_PRICE_RE = /(?:under|below|less than|up to)\s*£?\s*([\d,]+)\s*(k)?/i;
const HAVE_RE =
  /(?:do you have|have you got|got any|any)\s+(?:a |an |any )?([a-z][a-z\s-]{1,30}?)(?:\?|$| in stock| for sale)/i;

/**
 * Deterministic rule-based intent parser — no AI/LLM involved. Only the
 * three query shapes the chat widget is required to handle are recognised;
 * everything else falls through to "unknown" and gets a "call us" reply.
 */
export function parseChatMessage(raw: string): ChatIntent {
  const text = raw.trim().toLowerCase();
  if (!text) return { type: "unknown" };

  if (CHEAPEST_RE.test(text)) {
    return { type: "cheapest" };
  }

  const priceMatch = text.match(UNDER_PRICE_RE);
  if (priceMatch) {
    const digits = Number(priceMatch[1].replace(/,/g, ""));
    const pounds = priceMatch[2] ? digits * 1000 : digits;
    if (Number.isFinite(pounds) && pounds > 0) {
      return { type: "under_price", maxPricePence: Math.round(pounds * 100) };
    }
  }

  const haveMatch = text.match(HAVE_RE);
  if (haveMatch) {
    // Strip characters that are special in the PostgREST `.or()` filter
    // syntax so a stray comma/parenthesis in the query can't break the
    // lookup — the widget only ever reads, so this is a robustness guard,
    // not a security boundary.
    const term = haveMatch[1].replace(/[,()%]/g, "").trim();
    if (term.length >= 2) {
      return { type: "make", term };
    }
  }

  return { type: "unknown" };
}
