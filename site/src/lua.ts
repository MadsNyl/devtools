// A small Lua highlighter for the source views: comments, strings, keywords,
// numbers and `hs.*` calls. Good enough for our own scripts, not a parser.

export type TokenKind = "comment" | "string" | "keyword" | "number" | "hs" | "plain"

export interface Token {
  readonly kind: TokenKind
  readonly text: string
}

const KEYWORDS = new Set([
  "and", "break", "do", "else", "elseif", "end", "false", "for", "function", "if", "in",
  "local", "nil", "not", "or", "repeat", "return", "then", "true", "until", "while"
])

const RULES: ReadonlyArray<readonly [TokenKind, RegExp]> = [
  ["comment", /^--.*/],
  ["string", /^\[\[[\s\S]*?\]\]|^"(?:\\.|[^"\\])*"|^'(?:\\.|[^'\\])*'/],
  ["number", /^0x[0-9a-fA-F]+|^\d+(?:\.\d+)?/],
  ["hs", /^hs(?:\.\w+)+/],
  ["plain", /^[A-Za-z_]\w*/]
]

/** Splits one line into tokens. */
export const tokenize = (line: string): ReadonlyArray<Token> => {
  const out: Array<Token> = []
  let rest = line
  while (rest.length > 0) {
    let hit: Token | null = null
    for (const [kind, re] of RULES) {
      const m = re.exec(rest)
      if (m) {
        hit = { kind: kind === "plain" && KEYWORDS.has(m[0]) ? "keyword" : kind, text: m[0] }
        break
      }
    }
    hit ??= { kind: "plain", text: rest[0]! }
    const last = out[out.length - 1]
    if (hit.kind === "plain" && last?.kind === "plain") out[out.length - 1] = { kind: "plain", text: last.text + hit.text }
    else out.push(hit)
    rest = rest.slice(hit.text.length)
  }
  return out
}
