# devtools

Public monorepo for the dev tools I use: a landing page listing them, my Hammerspoon
scripts, and `install.sh`, which clones this repo to `~/.devtools` on any Mac and links
what it configures (README has the one-liner). Site live at https://devtools.madsnylund.no,
deployed by `../infra` (`domains/madsnylund.no/devtools.ts`). Repo `MadsNyl/devtools`
(was `MadsNyl/hammerspoon`; GitHub redirects the old URLs).

## Layout

- `install.sh` — clone/update `~/.devtools`, then one block per tool (today: Hammerspoon —
  install the cask, symlink `~/.hammerspoon` → `~/.devtools/hammerspoon`, pmset sudoers rule).
- `hammerspoon/` — the Hammerspoon config:
  - `init.lua` — entry point; requires each module.
  - `lib/` — `hyper.lua` (Caps Lock → F18 hyper key, `hyper.bind(key, fn)`),
    `toast.lua` (macOS-style pill HUD, `toast(icon, title, subtitle)` with `assets/<icon>.png`).
  - `modules/` — one script per feature, each `return function(hyper) … end`.
  - `assets/` — images (the toast icons; the site imports them too).
- `site/` — landing page: Vite + `effect/ui` (Effect 4.2, same setup as `../vault`), Tailwind 4,
  Hugeicons, Geist. One light theme (white + blue, no top bar, no pills or badges, lots of
  space), view in `site/src/App.ts`. Sections: Stack (from `site/src/tools.ts`), Hammerspoon
  (demo that plays the real toast, W toggles it; cards from the Lua files via
  `site/src/scripts.ts`), Under the hood, Install.

Each Lua file opens with tags the site reads, then a `--` line:

```lua
-- @name Stay Awake
-- @hotkey Caps Lock + W        (modules only; `+` separates keycaps)
-- @summary One or more lines,
-- @summary joined with spaces.
--
```

## Changes

- New tool on the page: add it to its group in `site/src/tools.ts`.
- New Hammerspoon script: `hammerspoon/modules/<name>.lua` with the tags above, require it in
  `hammerspoon/init.lua`, add a row to the README table. Needs root? Add a narrow NOPASSWD rule
  in `install.sh` and call it with `sudo -n`.
- New config to install: add a block to `install.sh` that links it from `~/.devtools`.
- Then redeploy: `cd ../infra && bun run deploy madsnylund.no/devtools`.

## This Mac

`~/.hammerspoon` is a home-manager symlink to `hammerspoon/` here (`~/Documents/dotfiles/home.nix`);
its pmset sudoers rule lives in `dotfiles/configuration.nix`. Reload with
`hs -c 'hs.reload()'` or the Hammerspoon menu.

## Site

```sh
cd site && bun install
bun run dev                       # :5173
bun run typecheck && bun run build
```
