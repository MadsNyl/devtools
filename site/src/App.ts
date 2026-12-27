import { Effect, Schema } from "effect"
import { Command, Head, UiSchema } from "effect/ui"
import { Html, HtmlHead, HtmlSubscription } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { cn } from "#lib/cn"
import { Icon, type IconName, Logo } from "./icons.ts"
import { tokenize, type TokenKind } from "./lua.ts"
import { INSTALL, libs, modules, REPO, type Script } from "./scripts.ts"
import { groups, toolCount, type Tool } from "./tools.ts"
// The same icons the Mac shows.
import awakeIcon from "../../hammerspoon/assets/awake.png"
import sleepyIcon from "../../hammerspoon/assets/sleepy.png"

export const Message = UiSchema.TaggedEnum({
  PressedToggle: {},
  PressedCopy: {},
  Copied: {},
  CopyFailed: {},
  ClearedCopied: {}
})

const CopyInstall = Command.make("site/CopyInstall", { args: {} }, () =>
  Effect.tryPromise(() => navigator.clipboard.writeText(INSTALL)).pipe(
    Effect.match({ onSuccess: () => Message.Copied(), onFailure: () => Message.CopyFailed() })
  ))

/** Turns the copy button's check mark back into the copy icon. */
const ClearCopied = Command.make("site/ClearCopied", { args: {} }, () =>
  Effect.sleep("1800 millis").pipe(Effect.as(Message.ClearedCopied())))

const Model = Schema.Struct({
  awake: Schema.Boolean,
  /** Bumped on every toggle; keys the demo toast so its animation replays. */
  toasts: Schema.Number,
  /** The copy button's feedback: copied, failed, or neither. */
  copied: Schema.NullOr(Schema.Boolean)
})
type Model = typeof Model.Type

export const App = Html.component({
  name: "App",
  model: Model,
  message: Message
}).make({
  // Starts with one toast queued (delayed in the view) so the demo plays once on load.
  init: () => ({ awake: true, toasts: 1, copied: null }),
  update: {
    PressedToggle: ($) => $.evolve({ awake: !$.model.awake, toasts: $.model.toasts + 1 }),
    PressedCopy: ($) => $.run(CopyInstall.make({})),
    Copied: ($) => $.evolve({ copied: true }).run(ClearCopied.make({})),
    CopyFailed: ($) => $.evolve({ copied: false }).run(ClearCopied.make({})),
    ClearedCopied: ($) => $.evolve({ copied: null })
  },
  // Caps Lock on its own never reaches the page, so W alone runs the demo.
  subscriptions: () => [
    HtmlSubscription.shortcuts([
      { key: "w", message: Message.PressedToggle() },
      { key: "W", message: Message.PressedToggle() }
    ])
  ],
  head: () => [Head.title("Devtools · Mads Nylund"), HtmlHead.lang("en")],
  view: (h, model) =>
    h.div.class("relative min-h-screen overflow-x-clip").children(
      Backdrop(h),
      h.main.class("relative").children(
        Hero(h, model),
        StackSection(h),
        ScriptsSection(h, model),
        BlocksSection(h),
        InstallSection(h, model.copied)
      ),
      Footer(h)
    )
})

type H = Html.H<typeof Message.Type>

// ---------- shared pieces ----------

const container = "mx-auto w-full max-w-6xl px-6 md:px-10"
const section = `${container} scroll-mt-12 py-32 md:py-44`

/** A physical-looking key. */
const Keycap = (h: H, label: string) =>
  h.kbd.class(
    "inline-flex h-7 min-w-7 items-center justify-center rounded-md border border-b-[3px] border-[#d5deec] bg-white px-2 " +
    "font-mono text-[12px] font-medium text-foreground shadow-[0_1px_2px_rgba(15,40,90,0.06)]"
  ).children(label)

const Keys = (h: H, keys: ReadonlyArray<string>) =>
  h.span.class("inline-flex items-center gap-2").children(
    keys.flatMap((k, i) => [
      ...(i > 0 ? [h.span.key(`plus-${i}`).class("text-sm text-muted-foreground").children("+")] : []),
      h.span.key(`key-${i}`).children(Keycap(h, k))
    ])
  )

const SectionHeader = (h: H, eyebrow: string, title: string, subtitle: string) =>
  h.div.class("flex max-w-2xl flex-col gap-5").children(
    h.p.class("m-0 text-[14px] font-medium text-brand").children(eyebrow),
    h.h2.class("m-0 text-4xl font-semibold tracking-[-0.035em] text-balance md:text-5xl").children(title),
    h.p.class("m-0 text-[17px] leading-relaxed text-muted-foreground text-pretty").children(subtitle)
  )

const Card = (h: H) =>
  h.div.class("relative overflow-hidden rounded-2xl border bg-white shadow-[0_1px_2px_rgba(15,40,90,0.04),0_24px_48px_-28px_rgba(15,40,90,0.18)]")

const external = { target: "_blank", rel: "noreferrer" }

// ---------- backdrop ----------

/** A soft blue sky behind the hero, fading to white. */
const Backdrop = (h: H) =>
  h.div.attr("aria-hidden", "true").class("pointer-events-none absolute inset-x-0 top-0 h-[1100px]").children(
    h.div.class("absolute inset-0 bg-gradient-to-b from-[#eaf2ff] via-[#f5f9ff] to-white"),
    h.div.class("absolute left-1/2 top-[-300px] h-[640px] w-[1000px] -translate-x-1/2 rounded-full bg-[#9cc3ff]/35 blur-[140px]"),
    h.div.class("absolute left-[8%] top-[260px] h-[300px] w-[380px] rounded-full bg-[#c9dcff]/50 blur-[120px]")
  )

// ---------- hero ----------

const Hero = (h: H, model: Model) =>
  h.section.attr("id", "top").class(`${container} relative flex flex-col items-center pt-24 pb-32 text-center md:pt-36 md:pb-44`).children(
    h.a.attr("href", "#top").class("animate-rise mb-14 flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-foreground no-underline").children(Logo(h), "devtools"),
    h.h1.class("animate-rise m-0 max-w-4xl text-[46px] leading-[1.04] font-semibold tracking-[-0.045em] text-balance [animation-delay:60ms] md:text-[80px]").children(
      "The tools I ",
      h.span.class("bg-gradient-to-br from-[#3b82f6] to-[#1e3a8a] bg-clip-text text-transparent").children("build"),
      " with."
    ),
    h.p.class("animate-rise mt-8 mb-0 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty [animation-delay:120ms]").children(
      `The ${toolCount} tools on my Mac for writing, running and shipping code, the Hammerspoon scripts I wrote for it, and one command that sets up the rest.`
    ),
    h.div.class("animate-rise mt-12 flex w-full max-w-xl flex-col items-center gap-5 [animation-delay:180ms]").children(
      InstallCommand(h, model.copied),
      h.div.class("flex items-center gap-6 text-[14px]").children(
        h.a.attr("href", "#stack").class("flex items-center gap-1.5 font-medium text-brand no-underline hover:underline").children("See the stack", Icon(h, "arrowRight", "size-4")),
        h.a.attrs({ href: REPO, ...external }).class("flex items-center gap-1.5 text-muted-foreground no-underline hover:text-foreground").children(Icon(h, "github", "size-4"), "GitHub")
      )
    )
  )

// ---------- stack ----------

const StackSection = (h: H) =>
  h.section.attr("id", "stack").class(section).children(
    SectionHeader(h, "Stack", "Everything I reach for, in one place.", "Agents, terminals, runtimes and the cloud. Most of it is installed and configured by nix-darwin, so a new Mac looks like the old one."),
    h.div.class("mt-20 flex flex-col gap-24").children(
      groups.map((g) =>
        h.div.key(g.title).class("grid gap-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-12").children(
          h.div.class("flex items-center gap-3 self-start md:sticky md:top-12 md:pt-4").children(
            Icon(h, g.icon, "size-5 text-brand"),
            h.h3.class("m-0 text-[17px] font-semibold tracking-tight").children(g.title)
          ),
          h.ul.class("m-0 grid list-none gap-x-10 gap-y-2 p-0 sm:grid-cols-2").children(g.tools.map((t) => ToolRow(h, t)))
        ))
    )
  )

const ToolRow = (h: H, t: Tool) =>
  h.li.key(t.name).children(
    h.a.attrs({ href: t.url, ...external })
      .class("group -mx-4 flex flex-col gap-1 rounded-xl px-4 py-4 no-underline transition-colors hover:bg-[#f3f7ff]")
      .children(
        h.span.class("flex items-center gap-2 text-[16px] font-semibold tracking-tight text-foreground").children(
          t.name,
          Icon(h, "external", "size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100")
        ),
        h.span.class("text-[15px] leading-relaxed text-muted-foreground").children(t.note)
      )
  )

const InstallCommand = (h: H, copied: boolean | null) =>
  h.div.class(
    "flex w-full items-center gap-3 rounded-xl border border-[#d9e4f5] bg-white py-2 pr-2 pl-5 text-left " +
    "shadow-[0_1px_2px_rgba(15,40,90,0.05),0_18px_40px_-24px_rgba(37,99,235,0.35)]"
  ).children(
    h.span.class("select-none font-mono text-[13px] text-brand").children("$"),
    h.code.class("min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px] text-foreground [scrollbar-width:none]").children(INSTALL),
    h.button
      .attrs({ type: "button", "aria-label": "Copy install command" })
      .class(buttonVariants({ variant: "default", size: "sm", class: "h-9 shrink-0 gap-1.5 px-3.5" }))
      .on("click", Message.PressedCopy())
      .children(
        Icon(h, copied === true ? "check" : "copy", "size-3.5"),
        copied === true ? "Copied" : copied === false ? "Press ⌘C" : "Copy"
      )
  )

// ---------- live demo ----------

/** A Mac screen with a notch: press W (or the keys) and the real toast plays. */
const Demo = (h: H, model: Model) =>
  h.div.class("flex flex-col items-center gap-8").children(
    h.div.class("relative w-full rounded-[24px] bg-[#0f1a2e] p-2 shadow-[0_50px_100px_-40px_rgba(15,40,90,0.45)]").children(
      h.div.class("relative aspect-[4/3] overflow-hidden rounded-[17px] bg-[linear-gradient(180deg,#5b9bff_0%,#8fbaff_45%,#dce9ff_100%)] text-left sm:aspect-[16/8.5]").children(
        // wallpaper: soft clouds
        h.div.attr("aria-hidden", "true").class("absolute -bottom-24 -left-10 h-[260px] w-[70%] rounded-full bg-white/70 blur-[60px]"),
        h.div.attr("aria-hidden", "true").class("absolute -right-16 bottom-10 h-[200px] w-[50%] rounded-full bg-white/60 blur-[60px]"),
        h.div.attr("aria-hidden", "true").class("absolute top-16 left-[30%] h-[160px] w-[40%] rounded-full bg-[#2f6fe0]/30 blur-[70px]"),
        // menu bar with the notch
        h.div.class("relative z-10 flex h-7 items-center justify-between bg-white/20 px-4 text-[11.5px] font-medium text-white backdrop-blur-md").children(
          h.div.class("flex items-center gap-4").children(h.span.class("font-semibold").children("Finder"), h.span.class("hidden sm:inline").children("File"), h.span.class("hidden sm:inline").children("Edit"), h.span.class("hidden sm:inline").children("View")),
          h.div.class("flex items-center gap-3 tabular-nums").children(
            model.awake ? h.span.class("flex items-center gap-1").children(Icon(h, "coffee", "size-3.5"), h.span.class("hidden sm:inline").children("Awake")) : null,
            h.span.children("Sun 27 Dec  16:51")
          )
        ),
        h.div.attr("aria-hidden", "true").class("absolute top-0 left-1/2 z-20 h-7 w-[22%] -translate-x-1/2 rounded-b-[12px] bg-black"),
        // the toast, as drawn by lib/toast.lua
        model.toasts > 0
          ? h.div.key(`toast-${model.toasts}`).attr("role", "status").class(cn("animate-toast absolute top-9 left-1/2 z-10 -ml-[115px] flex h-14 w-[230px] items-center rounded-full border border-white/15 bg-[#232326]/95 pr-6 pl-2.5 shadow-[0_6px_24px_rgba(0,0,0,0.3)]", model.toasts === 1 && "[animation-delay:1100ms]")).children(
            h.img.attrs({ src: model.awake ? awakeIcon : sleepyIcon, alt: "", width: "40", height: "40" }).class("size-10"),
            h.div.class("flex flex-1 flex-col items-center leading-tight").children(
              h.span.class("text-[15px] font-bold text-white").children("Stay Awake"),
              h.span.class("text-[13px] text-white/55").children(model.awake ? "On" : "Off")
            )
          )
          : null,
        // a terminal window showing what changed
        h.div.class("absolute bottom-[8%] left-[6%] z-0 w-[min(88%,420px)] overflow-hidden rounded-lg border border-black/10 bg-white/85 shadow-[0_20px_40px_-12px_rgba(15,40,90,0.35)] backdrop-blur-md").children(
          h.div.class("flex h-7 items-center gap-1.5 border-b border-black/5 px-3").children(
            ["bg-[#ff5f57]", "bg-[#febc2e]", "bg-[#28c840]"].map((c) => h.span.key(c).class(`size-2.5 rounded-full ${c}`)),
            h.span.class("ml-2 font-mono text-[10.5px] text-black/40").children("zsh")
          ),
          h.div.class("flex flex-col gap-0.5 p-3 font-mono text-[11.5px] leading-relaxed").children(
            h.div.children(h.span.class("text-brand").children("❯ "), h.span.class("text-[#0b1b3a]").children("pmset -g | grep SleepDisabled")),
            h.div.class("text-black/55").children(" SleepDisabled\t\t", h.span.class(model.awake ? "font-semibold text-brand" : "text-black/55").children(model.awake ? "1" : "0")),
            h.div.class("text-black/35").children(model.awake ? "# lid closed → still running" : "# lid closed → sleeps")
          )
        )
      )
    ),
    h.button
      .attrs({ type: "button", "aria-label": "Toggle Stay Awake in the demo" })
      .class("flex items-center gap-3 border-0 bg-transparent p-0 text-[14px] text-muted-foreground transition-colors hover:text-foreground active:translate-y-px")
      .on("click", Message.PressedToggle())
      .children(Keys(h, ["Caps Lock", "W"]), h.span.children(h.span.class("hidden md:inline").children("Press W, or click, "), "to try it"))
  )

// ---------- scripts ----------

const ScriptsSection = (h: H, model: Model) =>
  h.section.attr("id", "scripts").class(section).children(
    SectionHeader(h, "Hammerspoon", "My own macOS scripts, one hotkey per job.", "Caps Lock becomes a hyper key and every script hangs off it. The cards are read straight from the Lua files in the repo, so this list is always current."),
    h.div.class("mt-20 w-full").children(Demo(h, model)),
    h.div.class("mt-24 flex flex-col gap-8").children(modules.map((s) => ScriptCard(h, s))),
    h.p.class("mt-12 mb-0 text-center text-[15px] text-muted-foreground").children(
      "More on the way. Every new script is a file in ",
      h.code.class("font-mono text-[14px] text-foreground").children("hammerspoon/modules/"),
      " and one line in ",
      h.code.class("font-mono text-[14px] text-foreground").children("init.lua"),
      "."
    )
  )

const ScriptCard = (h: H, s: Script) =>
  Card(h).key(s.path).children(
    h.div.class("grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]").children(
      h.div.class("flex flex-col gap-6 p-8 md:p-12").children(
        Icon(h, "coffee", "size-7 text-brand"),
        h.div.class("flex flex-col gap-1").children(
          h.h3.class("m-0 text-2xl font-semibold tracking-tight").children(s.name),
          h.span.class("font-mono text-[12.5px] text-muted-foreground").children(s.path)
        ),
        h.p.class("m-0 text-[16px] leading-relaxed text-muted-foreground text-pretty").children(s.summary),
        s.hotkey === null ? null : Keys(h, s.hotkey),
        h.a.attrs({ href: `${REPO}/blob/main/${s.path}`, ...external })
          .class("mt-auto flex items-center gap-1.5 pt-4 text-[14px] font-medium text-brand no-underline hover:underline")
          .children("View on GitHub", Icon(h, "external", "size-3.5"))
      ),
      h.div.class("border-t md:border-t-0 md:border-l").children(Source(h, s, "max-h-[460px]"))
    )
  )

const tokenClass: Record<TokenKind, string> = {
  comment: "text-[#8a97ad]",
  string: "text-[#0a7d55]",
  keyword: "text-[#1d4ed8] font-medium",
  number: "text-[#b45309]",
  hs: "text-[#0e7490]",
  plain: "text-[#1e2a44]"
}

/** The file with line numbers and highlighting. */
const Source = (h: H, s: Script, height: string) =>
  h.div.class("flex h-full flex-col bg-[#f7faff]").children(
    h.div.class("flex h-11 shrink-0 items-center gap-2 border-b px-5 font-mono text-[12px] text-muted-foreground").children(
      Icon(h, "code", "size-3.5"), s.path,
      h.span.class("ml-auto").children(`${s.source.trimEnd().split("\n").length} lines`)
    ),
    h.pre.class(`m-0 flex-1 overflow-auto py-4 font-mono text-[12.5px] leading-[1.75] ${height} [scrollbar-width:thin]`).children(
      h.code.class("block min-w-max").children(
        s.source.trimEnd().split("\n").map((line, i) =>
          h.span.key(String(i)).class("flex px-5 hover:bg-[#eaf2ff]").children(
            h.span.class("mr-6 inline-block w-6 shrink-0 select-none text-right text-[#b7c3d6]").children(String(i + 1)),
            h.span.children(line === "" ? " " : tokenize(line).map((t, j) => h.span.key(String(j)).class(tokenClass[t.kind]).children(t.text)))
          ))
      )
    )
  )

// ---------- building blocks ----------

const blockIcon: Record<string, IconName> = { "hammerspoon/lib/hyper.lua": "keyboard", "hammerspoon/lib/toast.lua": "toast" }

const BlocksSection = (h: H) =>
  h.section.attr("id", "blocks").class(section).children(
    SectionHeader(h, "Under the hood", "Small building blocks, shared by every Hammerspoon script.", "Plain Lua, no Spoons, no dependencies. Read it in a minute, fork it in two."),
    h.div.class("mt-20 grid gap-8 md:grid-cols-2").children(
      libs.map((s) =>
        Card(h).key(s.path).class("flex flex-col").children(
          h.div.class("flex flex-col gap-4 p-8 md:p-10").children(
            Icon(h, blockIcon[s.path] ?? "module", "size-6 text-brand"),
            h.h3.class("m-0 text-xl font-semibold tracking-tight").children(s.name),
            h.p.class("m-0 text-[15px] leading-relaxed text-muted-foreground text-pretty").children(s.summary)
          ),
          h.div.class("mt-auto border-t").children(Source(h, s, "max-h-[280px]"))
        ))
    ),
    h.div.class("mt-24 grid gap-14 md:grid-cols-3 md:gap-10").children(
      Fact(h, "shield", "Least privilege", "The only root access is a sudoers rule for exactly two pmset commands."),
      Fact(h, "terminal", "One command", "Re-run the installer on any Mac to install, update or repair."),
      Fact(h, "module", "One file per script", "Modules return a function that takes the hyper key. Nothing global.")
    )
  )

const Fact = (h: H, icon: IconName, title: string, body: string) =>
  h.div.class("flex flex-col gap-3").children(
    Icon(h, icon, "size-6 text-brand"),
    h.h3.class("m-0 mt-1 text-[17px] font-semibold tracking-tight").children(title),
    h.p.class("m-0 text-[15px] leading-relaxed text-muted-foreground").children(body)
  )

// ---------- install ----------

const InstallSection = (h: H, copied: boolean | null) =>
  h.section.attr("id", "install").class(section).children(
    h.div.class("relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#eef4ff] to-[#f8fbff] px-6 py-24 md:px-16 md:py-32").children(
      h.div.attr("aria-hidden", "true").class("pointer-events-none absolute -bottom-48 left-1/2 h-80 w-[800px] -translate-x-1/2 rounded-full bg-[#9cc3ff]/40 blur-[120px]"),
      h.div.class("relative flex flex-col items-center gap-14 text-center").children(
        h.div.class("flex flex-col items-center gap-5").children(
          h.p.class("m-0 text-[14px] font-medium text-brand").children("Install"),
          h.h2.class("m-0 max-w-xl text-4xl font-semibold tracking-[-0.035em] text-balance md:text-5xl").children("On a new Mac in under a minute.")
        ),
        h.div.class("w-full max-w-xl").children(InstallCommand(h, copied)),
        h.ol.class("m-0 mt-4 grid w-full max-w-4xl list-none gap-12 p-0 text-left md:grid-cols-3 md:gap-10").children(
          [
            ["Run the command", "Clones the repo to ~/.devtools, links the Hammerspoon config and adds the pmset rule."],
            ["Allow Accessibility", "macOS asks once. Hammerspoon needs it to see your hotkeys."],
            ["Press Caps Lock + W", "The toast slides out. Close the lid; the Mac keeps going."]
          ].map(([title, body], i) =>
            h.li.key(String(i)).class("flex flex-col gap-2").children(
              h.span.class("font-mono text-[13px] text-brand").children(`0${i + 1}`),
              h.span.class("text-[17px] font-semibold tracking-tight").children(title!),
              h.span.class("text-[15px] leading-relaxed text-muted-foreground").children(body!)
            ))
        )
      )
    )
  )

// ---------- footer ----------

const Footer = (h: H) =>
  h.footer.class(`${container} flex flex-col gap-4 pt-8 pb-16 text-[14px] text-muted-foreground md:flex-row md:items-center`).children(
    h.div.class("flex items-center gap-2.5").children(Logo(h), h.span.children("devtools by ", h.a.attr("href", "https://madsnylund.no").class("text-foreground no-underline hover:underline").children("Mads Nylund"))),
    h.div.class("flex items-center gap-6 md:ml-auto").children(
      h.span.children("Built with Effect UI"),
      h.a.attrs({ href: "https://www.hammerspoon.org", ...external }).class("text-muted-foreground no-underline hover:text-foreground").children("Hammerspoon"),
      h.a.attrs({ href: REPO, ...external }).class("flex items-center gap-1.5 text-muted-foreground no-underline hover:text-foreground").children(Icon(h, "github", "size-4"), "GitHub")
    )
  )
