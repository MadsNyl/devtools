// The page's content comes from the Lua files themselves: each one opens with
// `-- @name`, `-- @summary` (may repeat, lines join) and, for modules, `-- @hotkey`.

export interface Script {
  readonly path: string
  readonly name: string
  readonly summary: string
  readonly hotkey: ReadonlyArray<string> | null
  readonly source: string
}

export const REPO = "https://github.com/MadsNyl/devtools"
export const INSTALL = `curl -fsSL https://raw.githubusercontent.com/MadsNyl/devtools/main/install.sh | bash`

const parse = (path: string, source: string): Script => {
  const tags: Record<string, Array<string>> = {}
  for (const line of source.split("\n")) {
    const m = /^-- @(\w+)\s+(.*)$/.exec(line)
    if (m) (tags[m[1]!] ??= []).push(m[2]!.trim())
  }
  return {
    path,
    name: tags.name?.[0] ?? path,
    summary: (tags.summary ?? []).join(" "),
    hotkey: tags.hotkey?.[0]?.split("+").map((k) => k.trim()) ?? null,
    // The tags are for this page; the source view starts at the real comment.
    source: source.replace(/^(-- @.*\n)+(--\n)?/, "")
  }
}

const load = (files: Record<string, string>) =>
  Object.entries(files)
    .map(([file, source]) => parse(file.replace(/^(\.\.\/)+/, ""), source))
    .sort((a, b) => a.name.localeCompare(b.name))

export const modules = load(import.meta.glob<string>("../../hammerspoon/modules/*.lua", { query: "?raw", import: "default", eager: true }))
export const libs = load(import.meta.glob<string>("../../hammerspoon/lib/*.lua", { query: "?raw", import: "default", eager: true }))
