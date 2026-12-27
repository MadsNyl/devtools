import { Effect, Schema } from "effect"
import { Command, Head, UiSchema } from "effect/ui"
import { Html, HtmlHead, HtmlSubscription } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { cn } from "#lib/cn"
import { Icon, type IconName, Logo } from "./icons.ts"
import { tokenize, type TokenKind } from "./lua.ts"
import { INSTALL, libs, modules, REPO, type Script } from "./scripts.ts"
// The same icons the Mac shows.
import awakeIcon from "../../assets/awake.png"
import sleepyIcon from "../../assets/sleepy.png"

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
  head: () => [Head.title("Hammerspoon scripts · Mads Nylund"), HtmlHead.lang("en")],
  view: (h, model) =>
    h.div.class("relative min-h-screen overflow-x-clip").children(
      Backdrop(h),
      Nav(h),
      h.main.class("relative").children(
        Hero(h, model),
        ScriptsSection(h),
        BlocksSection(h),
        InstallSection(h, model.copied)
      ),
      Footer(h)
    )
})

type H = Html.H<typeof Message.Type>

// ---------- shared pieces ----------

const container = "mx-auto w-full max-w-6xl px-5 md:px-8"

/** A physical-looking key. */
const Keycap = (h: H, label: string, size: "sm" | "lg" = "sm") =>
  h.kbd.class(cn(
    "inline-flex items-center justify-center rounded-md border border-b-[3px] border-input bg-gradient-to-b from-[#202024] to-[#16161a]",
    "font-mono font-medium text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
    size === "sm" ? "h-6 min-w-6 px-1.5 text-[11.5px]" : "h-11 min-w-11 px-3.5 text-[15px]"
  )).children(label)

const Keys = (h: H, keys: ReadonlyArray<string>, size: "sm" | "lg" = "sm") =>
  h.span.class("inline-flex items-center gap-1.5").children(
    keys.flatMap((k, i) => [
      ...(i > 0 ? [h.span.key(`plus-${i}`).class("text-xs text-muted-foreground").children("+")] : []),
      h.span.key(`key-${i}`).children(Keycap(h, k, size))
    ])
  )

const SectionHeader = (h: H, eyebrow: string, title: string, subtitle: string) =>
  h.div.class("flex max-w-2xl flex-col gap-3").children(
    h.p.class("m-0 font-mono text-[13px] text-brand").children(`// ${eyebrow}`),
    h.h2.class("m-0 text-3xl font-semibold tracking-[-0.03em] text-balance md:text-4xl").children(title),
    h.p.class("m-0 text-muted-foreground text-pretty").children(subtitle)
  )

const Card = (h: H) =>
  h.div.class(
    "group relative overflow-hidden rounded-xl border bg-card/80 backdrop-blur-sm " +
    "shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors duration-200 hover:border-input"
  )

// ---------- backdrop ----------

/** Dot grid fading out from the top, with a warm glow behind the hero. */
const Backdrop = (h: H) =>
  h.div.attr("aria-hidden", "true").class("pointer-events-none absolute inset-x-0 top-0 h-[900px]").children(
    h.div.class("absolute inset-0 bg-dots [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]"),
    h.div.class("absolute left-1/2 top-[-260px] h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-brand/15 blur-[120px]"),
    h.div.class("absolute left-[62%] top-[120px] h-[320px] w-[420px] rounded-full bg-indigo-500/10 blur-[110px]")
  )

// ---------- nav ----------

const Nav = (h: H) =>
  h.header.class("sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur-xl").children(
    h.div.class(`${container} flex h-14 items-center gap-6`).children(
      h.a.attr("href", "#top").class("flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-foreground no-underline").children(
        Logo(h),
        h.span.children("hammerspoon"),
        h.span.class("hidden rounded-full border px-2 py-px font-mono text-[11px] font-normal text-muted-foreground sm:inline").children(`${modules.length} ${modules.length === 1 ? "script" : "scripts"}`)
      ),
      h.nav.attr("aria-label", "Sections").class("ml-auto hidden items-center gap-1 md:flex").children(
        [["Scripts", "#scripts"], ["Under the hood", "#blocks"], ["Install", "#install"]].map(([label, href]) =>
          h.a.key(href!).attr("href", href!).class(buttonVariants({ variant: "ghost", size: "sm", class: "text-muted-foreground hover:text-foreground" })).children(label!))
      ),
      h.a.attrs({ href: REPO, target: "_blank", rel: "noreferrer" })
        .class(buttonVariants({ variant: "outline", size: "sm", class: "ml-auto gap-2 md:ml-0" }))
        .children(Icon(h, "github"), "GitHub")
    )
  )

// ---------- hero ----------

const Hero = (h: H, model: Model) =>
  h.section.attr("id", "top").class(`${container} relative flex flex-col items-center pt-20 pb-24 text-center md:pt-28`).children(
    h.a.attrs({ href: "#scripts" })
      .class("animate-rise group mb-7 inline-flex items-center gap-2 rounded-full border bg-card/60 py-1 pr-3 pl-1 text-[13px] text-muted-foreground no-underline backdrop-blur hover:text-foreground")
      .children(
        h.span.class("rounded-full bg-brand-soft px-2 py-0.5 font-mono text-[11.5px] text-brand-soft-foreground").children("new"),
        h.span.children("Stay Awake", h.span.class("hidden sm:inline").children(": keep working with the lid closed")),
        Icon(h, "arrowRight", "size-3.5 transition-transform group-hover:translate-x-0.5")
      ),
    h.h1.class("animate-rise m-0 max-w-4xl text-[44px] leading-[1.02] font-semibold tracking-[-0.045em] text-balance [animation-delay:60ms] md:text-[76px]").children(
      "Make macOS do ",
      h.span.class("bg-gradient-to-br from-[#ffd38a] via-brand to-[#e2761b] bg-clip-text text-transparent").children("exactly"),
      " what you mean."
    ),
    h.p.class("animate-rise mt-6 mb-0 max-w-xl text-[17px] text-muted-foreground text-pretty [animation-delay:120ms]").children(
      "A small, open collection of Hammerspoon Lua scripts. Caps Lock becomes a hyper key, and one command sets up any Mac."
    ),
    h.div.class("animate-rise mt-9 flex w-full max-w-xl flex-col items-center gap-3 [animation-delay:180ms]").children(
      InstallCommand(h, model.copied),
      h.p.class("m-0 text-[13px] text-muted-foreground").children("Installs Hammerspoon if needed, then clones into ~/.hammerspoon.")
    ),
    h.div.class("animate-rise mt-16 w-full max-w-4xl [animation-delay:260ms]").children(Demo(h, model))
  )

const InstallCommand = (h: H, copied: boolean | null) =>
  h.div.class(
    "group/cmd relative flex w-full items-center gap-3 rounded-xl border bg-[#0d0d10]/90 py-2 pr-2 pl-4 text-left " +
    "shadow-[0_0_0_1px_rgba(255,255,255,0.02),0_20px_60px_-20px_rgba(245,165,36,0.25)] backdrop-blur"
  ).children(
    h.span.class("select-none font-mono text-[13px] text-brand").children("$"),
    h.code.class("min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px] text-foreground [scrollbar-width:none]").children(INSTALL),
    h.button
      .attrs({ type: "button", "aria-label": "Copy install command" })
      .class(buttonVariants({ variant: copied === true ? "brand" : "secondary", size: "sm", class: "h-8 shrink-0 gap-1.5 px-3" }))
      .on("click", Message.PressedCopy())
      .children(
        Icon(h, copied === true ? "check" : "copy", "size-3.5"),
        copied === true ? "Copied" : copied === false ? "Press ⌘C" : "Copy"
      )
  )

// ---------- live demo ----------

/** A Mac screen with a notch: press W (or the keys) and the real toast plays. */
const Demo = (h: H, model: Model) =>
  h.div.class("flex flex-col items-center gap-6").children(
    h.div.class("relative w-full rounded-[22px] border bg-[#0c0c0e] p-2 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]").children(
      h.div.class("relative aspect-[4/3] overflow-hidden sm:aspect-[16/8.5] rounded-[15px] bg-[radial-gradient(120%_120%_at_20%_0%,#3b2a63_0%,#1c1a3a_35%,#0f1326_60%,#2b1607_100%)] text-left").children(
        // wallpaper glow
        h.div.attr("aria-hidden", "true").class("absolute -right-20 -bottom-24 size-[420px] rounded-full bg-[#ff8a3d]/30 blur-[90px]"),
        h.div.attr("aria-hidden", "true").class("absolute -top-10 left-1/4 size-[300px] rounded-full bg-[#7c5cff]/25 blur-[90px]"),
        // menu bar with the notch
        h.div.class("relative z-10 flex h-7 items-center justify-between bg-black/25 px-4 text-[11.5px] font-medium text-white/85 backdrop-blur-md").children(
          h.div.class("flex items-center gap-4").children(h.span.class("font-semibold").children("Finder"), h.span.class("hidden sm:inline").children("File"), h.span.class("hidden sm:inline").children("Edit"), h.span.class("hidden sm:inline").children("View")),
          h.div.class("flex items-center gap-3 tabular-nums").children(
            model.awake ? h.span.class("flex items-center gap-1 text-brand").children(Icon(h, "coffee", "size-3.5"), h.span.class("hidden sm:inline").children("Awake")) : null,
            h.span.children("Sun 27 Dec  16:51")
          )
        ),
        h.div.attr("aria-hidden", "true").class("absolute top-0 left-1/2 z-20 h-7 w-[22%] -translate-x-1/2 rounded-b-[12px] bg-black"),
        // the toast, as drawn by lib/toast.lua
        model.toasts > 0
          ? h.div.key(`toast-${model.toasts}`).attr("role", "status").class(cn("animate-toast absolute top-9 left-1/2 z-10 -ml-[115px] flex h-14 w-[230px] items-center rounded-full border border-white/15 bg-[#232326]/95 pr-6 pl-2.5 shadow-[0_6px_24px_rgba(0,0,0,0.45)]", model.toasts === 1 && "[animation-delay:1100ms]")).children(
            h.img.attrs({ src: model.awake ? awakeIcon : sleepyIcon, alt: "", width: "40", height: "40" }).class("size-10"),
            h.div.class("flex flex-1 flex-col items-center leading-tight").children(
              h.span.class("text-[15px] font-bold text-white").children("Stay Awake"),
              h.span.class("text-[13px] text-white/55").children(model.awake ? "On" : "Off")
            )
          )
          : null,
        // a terminal window showing what changed
        h.div.class("absolute bottom-[8%] left-[6%] z-0 w-[min(88%,420px)] overflow-hidden rounded-lg border border-white/10 bg-[#101014]/85 shadow-2xl backdrop-blur-md").children(
          h.div.class("flex h-7 items-center gap-1.5 border-b border-white/5 px-3").children(
            ["bg-[#ff5f57]", "bg-[#febc2e]", "bg-[#28c840]"].map((c) => h.span.key(c).class(`size-2.5 rounded-full ${c}`)),
            h.span.class("ml-2 font-mono text-[10.5px] text-white/40").children("zsh")
          ),
          h.div.class("flex flex-col gap-0.5 p-3 font-mono text-[11.5px] leading-relaxed").children(
            h.div.children(h.span.class("text-brand").children("❯ "), h.span.class("text-white/85").children("pmset -g | grep SleepDisabled")),
            h.div.class("text-white/60").children(" SleepDisabled\t\t", h.span.class(model.awake ? "text-brand" : "text-white/60").children(model.awake ? "1" : "0")),
            h.div.class("text-white/40").children(model.awake ? "# lid closed → still running" : "# lid closed → sleeps")
          )
        )
      )
    ),
    h.button
      .attrs({ type: "button", "aria-label": "Toggle Stay Awake in the demo" })
      .class("flex items-center gap-3 rounded-full border bg-card/70 py-1.5 pr-4 pl-2 text-[13px] text-muted-foreground backdrop-blur transition-colors hover:text-foreground active:translate-y-px")
      .on("click", Message.PressedToggle())
      .children(Keys(h, ["Caps Lock", "W"]), h.span.children(h.span.class("hidden md:inline").children("Press W, or click, "), "to try it"))
  )

// ---------- scripts ----------

const ScriptsSection = (h: H) =>
  h.section.attr("id", "scripts").class(`${container} scroll-mt-20 py-24`).children(
    SectionHeader(h, "scripts", "One hotkey per job.", "Every script hangs off Caps Lock. Each card is read straight from the Lua file in the repo, so this list is always current."),
    h.div.class("mt-12 grid gap-4 md:grid-cols-2").children(modules.map((s) => ScriptCard(h, s, "coffee"))),
    h.div.class("mt-4 rounded-xl border border-dashed p-6 text-center text-[13px] text-muted-foreground").children(
      "More on the way. Every new script is a file in ",
      h.code.class("rounded bg-muted px-1.5 py-0.5 font-mono text-[12px] text-foreground").children("modules/"),
      " and one line in ",
      h.code.class("rounded bg-muted px-1.5 py-0.5 font-mono text-[12px] text-foreground").children("init.lua"),
      "."
    )
  )

const ScriptCard = (h: H, s: Script, icon: IconName) =>
  Card(h).key(s.path).class("md:col-span-2").children(
    h.div.class("grid gap-0 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]").children(
      h.div.class("flex flex-col gap-5 p-6 md:p-8").children(
        h.div.class("flex items-center gap-3").children(
          h.span.class("grid size-10 place-items-center rounded-lg border bg-brand-soft/60 text-brand").children(Icon(h, icon, "size-5")),
          h.div.class("flex flex-col").children(
            h.h3.class("m-0 text-lg font-semibold tracking-tight").children(s.name),
            h.span.class("font-mono text-[12px] text-muted-foreground").children(s.path)
          )
        ),
        h.p.class("m-0 text-muted-foreground text-pretty").children(s.summary),
        s.hotkey === null ? null : h.div.class("flex items-center gap-3 text-[13px] text-muted-foreground").children(Keys(h, s.hotkey)),
        h.div.class("mt-auto flex flex-wrap gap-2 pt-2").children(
          h.a.attrs({ href: `${REPO}/blob/main/${s.path}`, target: "_blank", rel: "noreferrer" })
            .class(buttonVariants({ variant: "outline", size: "sm", class: "gap-1.5" }))
            .children(Icon(h, "code", "size-3.5"), "View on GitHub", Icon(h, "external", "size-3 text-muted-foreground"))
        )
      ),
      h.div.class("border-t md:border-t-0 md:border-l").children(Source(h, s, "max-h-[420px]"))
    )
  )

const tokenClass: Record<TokenKind, string> = {
  comment: "text-[#6b6b75]",
  string: "text-[#a8d58f]",
  keyword: "text-[#c4a7ff]",
  number: "text-[#f5c46a]",
  hs: "text-[#7cc7ff]",
  plain: "text-[#d6d6dc]"
}

/** The file with line numbers and highlighting. */
const Source = (h: H, s: Script, height: string) =>
  h.div.class("flex h-full flex-col bg-[#0b0b0d]").children(
    h.div.class("flex h-9 shrink-0 items-center gap-2 border-b px-4 font-mono text-[11.5px] text-muted-foreground").children(
      Icon(h, "code", "size-3.5"), s.path,
      h.span.class("ml-auto").children(`${s.source.trimEnd().split("\n").length} lines`)
    ),
    h.pre.class(`m-0 flex-1 overflow-auto py-3 font-mono text-[12px] leading-[1.7] ${height} [scrollbar-width:thin]`).children(
      h.code.class("block min-w-max").children(
        s.source.trimEnd().split("\n").map((line, i) =>
          h.span.key(String(i)).class("flex px-4 hover:bg-white/[0.025]").children(
            h.span.class("mr-5 inline-block w-6 shrink-0 select-none text-right text-[#3f3f46]").children(String(i + 1)),
            h.span.children(line === "" ? " " : tokenize(line).map((t, j) => h.span.key(String(j)).class(tokenClass[t.kind]).children(t.text)))
          ))
      )
    )
  )

// ---------- building blocks ----------

const blockIcon: Record<string, IconName> = { "lib/hyper.lua": "keyboard", "lib/toast.lua": "toast" }

const BlocksSection = (h: H) =>
  h.section.attr("id", "blocks").class(`${container} scroll-mt-20 py-24`).children(
    SectionHeader(h, "under the hood", "Small building blocks, shared by every script.", "Plain Lua, no Spoons, no dependencies. Read it in a minute, fork it in two."),
    h.div.class("mt-12 grid gap-4 md:grid-cols-2").children(
      libs.map((s) =>
        Card(h).key(s.path).class("flex flex-col").children(
          h.div.class("flex flex-col gap-3 p-6").children(
            h.div.class("flex items-center gap-3").children(
              h.span.class("grid size-9 place-items-center rounded-lg border bg-muted text-foreground").children(Icon(h, blockIcon[s.path] ?? "module", "size-[18px]")),
              h.h3.class("m-0 text-base font-semibold tracking-tight").children(s.name),
              h.span.class("ml-auto font-mono text-[12px] text-muted-foreground").children(s.path)
            ),
            h.p.class("m-0 text-[14px] text-muted-foreground text-pretty").children(s.summary)
          ),
          h.div.class("mt-auto border-t").children(Source(h, s, "max-h-[260px]"))
        ))
    ),
    h.div.class("mt-4 grid gap-4 md:grid-cols-3").children(
      Fact(h, "shield", "Least privilege", "The only root access is a sudoers rule for exactly two pmset commands."),
      Fact(h, "terminal", "One command", "Re-run the installer on any Mac to install, update or repair."),
      Fact(h, "module", "One file per script", "Modules return a function that takes the hyper key. Nothing global.")
    )
  )

const Fact = (h: H, icon: IconName, title: string, body: string) =>
  Card(h).class("flex flex-col gap-2 p-5").children(
    h.div.class("flex items-center gap-2 text-[14px] font-medium").children(Icon(h, icon, "size-4 text-brand"), title),
    h.p.class("m-0 text-[13.5px] text-muted-foreground").children(body)
  )

// ---------- install ----------

const InstallSection = (h: H, copied: boolean | null) =>
  h.section.attr("id", "install").class(`${container} scroll-mt-20 py-24`).children(
    Card(h).class("relative overflow-hidden px-6 py-14 md:px-14").children(
      h.div.attr("aria-hidden", "true").class("pointer-events-none absolute inset-0 bg-dots opacity-60 [mask-image:radial-gradient(ellipse_60%_80%_at_50%_100%,black,transparent)]"),
      h.div.attr("aria-hidden", "true").class("pointer-events-none absolute -bottom-40 left-1/2 h-72 w-[700px] -translate-x-1/2 rounded-full bg-brand/15 blur-[100px]"),
      h.div.class("relative flex flex-col items-center gap-10 text-center").children(
        h.div.class("flex flex-col items-center gap-3").children(
          h.p.class("m-0 font-mono text-[13px] text-brand").children("// install"),
          h.h2.class("m-0 max-w-xl text-3xl font-semibold tracking-[-0.03em] text-balance md:text-4xl").children("On a new Mac in under a minute.")
        ),
        h.div.class("w-full max-w-xl").children(InstallCommand(h, copied)),
        h.ol.class("m-0 grid w-full max-w-3xl list-none gap-3 p-0 text-left md:grid-cols-3").children(
          [
            ["Run the command", "Installs Hammerspoon with Homebrew, clones the repo and adds the pmset rule."],
            ["Allow Accessibility", "macOS asks once. Hammerspoon needs it to see your hotkeys."],
            ["Press Caps Lock + W", "The toast slides out. Close the lid; the Mac keeps going."]
          ].map(([title, body], i) =>
            h.li.key(String(i)).class("flex gap-3 rounded-lg border bg-background/60 p-4 backdrop-blur").children(
              h.span.class("grid size-6 shrink-0 place-items-center rounded-full bg-brand-soft font-mono text-[12px] text-brand-soft-foreground").children(String(i + 1)),
              h.div.class("flex flex-col gap-1").children(
                h.span.class("text-[14px] font-medium").children(title!),
                h.span.class("text-[13px] text-muted-foreground").children(body!)
              )
            ))
        )
      )
    )
  )

// ---------- footer ----------

const Footer = (h: H) =>
  h.footer.class("border-t").children(
    h.div.class(`${container} flex flex-col gap-3 py-8 text-[13px] text-muted-foreground md:flex-row md:items-center`).children(
      h.div.class("flex items-center gap-2").children(Logo(h), h.span.children("hammerspoon by ", h.a.attr("href", "https://madsnylund.no").class("text-foreground no-underline hover:underline").children("Mads Nylund"))),
      h.div.class("flex items-center gap-5 md:ml-auto").children(
        h.span.children("Built with Effect UI"),
        h.a.attrs({ href: "https://www.hammerspoon.org", target: "_blank", rel: "noreferrer" }).class("text-muted-foreground no-underline hover:text-foreground").children("Hammerspoon"),
        h.a.attrs({ href: REPO, target: "_blank", rel: "noreferrer" }).class("flex items-center gap-1.5 text-muted-foreground no-underline hover:text-foreground").children(Icon(h, "github", "size-3.5"), "Source")
      )
    )
  )
