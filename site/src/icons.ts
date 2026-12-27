// Icons from Hugeicons' free set (https://hugeicons.com, MIT). Each icon is plain
// `[tag, attrs]` data with React-style attribute names; `Icon` draws it as SVG.
import {
  AiBrain01Icon,
  AppleIcon,
  ArrowRight01Icon,
  CloudIcon,
  ArrowUpRight01Icon,
  CodeIcon,
  Coffee02Icon,
  Copy01Icon,
  GithubIcon,
  Hammer01Icon,
  KeyboardIcon,
  Notification01Icon,
  PuzzleIcon,
  Shield01Icon,
  SquareLock02Icon,
  TerminalIcon,
  Tick02Icon
} from "@hugeicons/core-free-icons"
import type { Html } from "effect/ui/html"

type IconData = ReadonlyArray<readonly [string, Readonly<Record<string, string | number>>]>

export const icons = {
  logo: Hammer01Icon,
  github: GithubIcon,
  copy: Copy01Icon,
  check: Tick02Icon,
  arrowRight: ArrowRight01Icon,
  external: ArrowUpRight01Icon,
  terminal: TerminalIcon,
  keyboard: KeyboardIcon,
  coffee: Coffee02Icon,
  code: CodeIcon,
  toast: Notification01Icon,
  shield: Shield01Icon,
  module: PuzzleIcon,
  agent: AiBrain01Icon,
  cloud: CloudIcon,
  mac: AppleIcon,
  lock: SquareLock02Icon
} satisfies Record<string, IconData>

export type IconName = keyof typeof icons

// `strokeWidth` → `stroke-width`; React's `key` isn't an attribute.
const toAttrs = (attrs: Readonly<Record<string, string | number>>) => {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(attrs)) {
    if (k !== "key") out[k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)] = String(v)
  }
  return out
}

/** A 24px-grid icon in currentColor, sized by its class (default size-4), hidden from screen readers. */
export const Icon = <Msg>(h: Html.H<Msg>, name: IconName, className = "size-4") =>
  h.el("svg")
    .attrs({ viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", class: `shrink-0 ${className}` })
    .children((icons[name] as IconData).map(([tag, attrs]) => h.el(tag).attrs(toAttrs(attrs))))

/** The mark, as in public/favicon.svg: the hammer on a blue rounded square. */
export const Logo = <Msg>(h: Html.H<Msg>) =>
  h.span
    .attr("aria-hidden", "true")
    .class("grid size-7 shrink-0 place-items-center rounded-[8px] bg-brand text-brand-foreground shadow-[0_4px_12px_-4px_rgba(37,99,235,0.6)]")
    .children(Icon(h, "logo", "size-[18px]"))
