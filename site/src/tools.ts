import type { IconName } from "./icons.ts"

// The dev tools on my Mac, grouped. Add a tool here and it shows up on the page.

export interface Tool {
  readonly name: string
  readonly note: string
  readonly url: string
}

export interface Group {
  readonly title: string
  readonly icon: IconName
  readonly tools: ReadonlyArray<Tool>
}

export const groups: ReadonlyArray<Group> = [
  {
    title: "Agents and editors",
    icon: "agent",
    tools: [
      { name: "Claude Code", note: "My main coding agent, in the terminal and in T3 Code.", url: "https://claude.com/claude-code" },
      { name: "T3 Code", note: "A desktop home for agent threads, worktrees and previews.", url: "https://github.com/pingdotgg/t3code" },
      { name: "Conductor", note: "Runs several agents side by side, one worktree each.", url: "https://conductor.build" },
      { name: "VS Code", note: "For reading diffs and the odd manual edit.", url: "https://code.visualstudio.com" },
      { name: "Zed", note: "A fast editor for when VS Code feels heavy.", url: "https://zed.dev" },
      { name: "Xcode", note: "Builds and signs my iPhone apps locally.", url: "https://developer.apple.com/xcode/" },
      { name: "DataGrip", note: "Postgres and D1 browsing.", url: "https://www.jetbrains.com/datagrip/" }
    ]
  },
  {
    title: "Terminal and shell",
    icon: "terminal",
    tools: [
      { name: "WezTerm", note: "My terminal, configured in Lua.", url: "https://wezterm.org" },
      { name: "Ghostty", note: "A native, GPU-fast terminal I keep around.", url: "https://ghostty.org" },
      { name: "zsh + Starship", note: "Autosuggestions, syntax highlighting and a one-line prompt.", url: "https://starship.rs" },
      { name: "lazygit", note: "Git in a terminal UI: staging hunks, rebasing, branches.", url: "https://github.com/jesseduffield/lazygit" },
      { name: "ripgrep + fd", note: "Searching code and files, fast.", url: "https://github.com/BurntSushi/ripgrep" },
      { name: "fzf", note: "Fuzzy finding for everything else.", url: "https://github.com/junegunn/fzf" },
      { name: "jq", note: "Slicing JSON from APIs and CLIs.", url: "https://jqlang.org" },
      { name: "GitHub CLI", note: "Repos, PRs and the API, without the browser.", url: "https://cli.github.com" }
    ]
  },
  {
    title: "Languages and runtimes",
    icon: "code",
    tools: [
      { name: "TypeScript + Effect", note: "Almost everything I write, front to back.", url: "https://effect.website" },
      { name: "Bun", note: "Runtime, package manager and script runner.", url: "https://bun.sh" },
      { name: "Node + pnpm", note: "For monorepos that need Turborepo.", url: "https://pnpm.io" },
      { name: "Go", note: "Small CLIs.", url: "https://go.dev" },
      { name: "Rust", note: "When something has to be fast.", url: "https://www.rust-lang.org" },
      { name: "uv", note: "Python without the pain.", url: "https://docs.astral.sh/uv/" },
      { name: "mise", note: "Per-project tool versions.", url: "https://mise.jdx.dev" }
    ]
  },
  {
    title: "Cloud and infra",
    icon: "cloud",
    tools: [
      { name: "Alchemy", note: "Infrastructure as Effect code for every project I host.", url: "https://alchemy.run" },
      { name: "Cloudflare", note: "DNS, Workers, R2 and D1. This page runs on it.", url: "https://www.cloudflare.com" },
      { name: "Railway", note: "Long-running services and Postgres.", url: "https://railway.com" },
      { name: "Docker", note: "Local databases and anything that wants a container.", url: "https://www.docker.com" },
      { name: "Fly.io", note: "Apps that need to run close to users.", url: "https://fly.io" }
    ]
  },
  {
    title: "Mac setup",
    icon: "mac",
    tools: [
      { name: "nix-darwin", note: "The whole Mac as one flake: settings, brews and casks.", url: "https://github.com/nix-darwin/nix-darwin" },
      { name: "home-manager", note: "Dotfiles, shell and fonts, declared in Nix.", url: "https://github.com/nix-community/home-manager" },
      { name: "Homebrew", note: "Installed and pinned by nix-darwin.", url: "https://brew.sh" },
      { name: "Hammerspoon", note: "Lua automation for macOS. My scripts are below.", url: "https://www.hammerspoon.org" },
      { name: "Ollama", note: "Local models for offline experiments.", url: "https://ollama.com" },
      { name: "Screen Studio", note: "Polished screen recordings for demos.", url: "https://screen.studio" }
    ]
  },
  {
    title: "Made by me",
    icon: "lock",
    tools: [
      { name: "sec", note: "My secrets store and CLI. No credential lives on disk.", url: "https://github.com/MadsNyl/secrets" },
      { name: "Vault", note: "Web and iPhone app for the secrets store.", url: "https://vault.madsnylund.no" }
    ]
  }
]

export const toolCount = groups.reduce((n, g) => n + g.tools.length, 0)
