// Everything the page says about each project. Order = order on the page (AI first, then games).
// Library numbers for MRKS4 come from data/mrks4.js (tools/mrks4_stats.py), not from here.
window.PROJECTS = [
  {
    id: "plenum",
    name: "Plenum",
    kind: "AI tooling",
    state: { label: "Released", tone: "good" },
    tagline: "Your AI coding subscriptions, working as one team.",
    overview:
      "A desktop app that turns the AI coding CLIs you already use into one team. Give it a goal and a folder: " +
      "it splits the goal into tasks, one AI builds each task in its own git worktree, your tests run, and a " +
      "different AI reviews the diff. Nothing reaches your branch until you approve it.",
    links: [
      { label: "Repository", href: "https://github.com/MarcoWithoutPolo/plenum" },
      { label: "Download 1.0.1", href: "https://github.com/MarcoWithoutPolo/plenum/releases/latest", primary: true },
    ],
    facts: [
      { k: "Latest release", v: "1.0.1", sub: "14 Nov 2026" },
      { k: "AIs it drives", v: "7", sub: "CLIs you sign in to yourself" },
      { k: "Platforms", v: "3", sub: "Windows · macOS · Linux" },
      { k: "Kanban benchmark", v: "12/12", sub: "hidden checks, 11 min" },
    ],
    update: {
      date: "2026-11-14",
      title: "1.0 is out",
      body: [
        "Plenum 1.0 shipped, followed the same day by 1.0.1 (Windows process clean-up, previews and tests " +
          "that get the project's packages, a Report a problem flow).",
        "The default team (Claude plans and reviews, Codex builds) now comes from measured runs of six " +
          "candidate teams, not from a guess.",
      ],
      next: [
        "Code-signed installers for Windows and macOS",
        "Hands-on testing of the macOS and Linux builds",
      ],
    },
    modes: [
      { name: "Projects", text: "An autonomous plan, build, test and review loop that can run for hours and paces itself against each plan's usage limits." },
      { name: "Council", text: "One question to every AI at once, then a merged answer with citations and the points where they disagree." },
      { name: "Chat", text: "Talk to any of them, with the model and reasoning effort picked per conversation." },
    ],
    agents: ["Claude Code", "Codex", "Antigravity", "Copilot", "Cursor", "Grok Build", "Local models"],
    stack: ["TypeScript", "Electron", "React", "AGPL-3.0"],
  },
  {
    id: "mrks4",
    name: "MRKS4",
    kind: "Game preservation",
    state: { label: "In development", tone: "work" },
    tagline: "PS4 games, relinked to run natively on PC. Not an emulator.",
    overview:
      "A clean-room, ahead-of-time relinker. It takes the executable of a game you own and dumped from your own " +
      "console, rewrites the parts that only make sense on a PS4 and links it against our own re-implementations " +
      "of the system libraries. The game's x86-64 code runs directly on your CPU; GPU shaders are translated to " +
      "Vulkan the first time a game uses them.",
    links: [
      { label: "Repository", href: "https://github.com/MarcoWithoutPolo/MRKS4", primary: true },
      { label: "How to contribute", href: "https://github.com/MarcoWithoutPolo/MRKS4/blob/main/CONTRIBUTING.md" },
    ],
    update: {
      date: "2026-12-19",
      title: "Bloodborne at its full 30 frames per second, and its rooms are drawn every time",
      body: [
        "Bloodborne's first area now runs at the game's own limit of 30 frames per second (it was 16 to 18). " +
          "Most of the lost time was not drawing: hundreds of tiny end-of-work markers a frame were each sent " +
          "to system memory on their own, and render targets were cleared and copied through system memory. " +
          "Geometry shaders are in as well, so the last missing floor pieces are drawn.",
        "A fault that took a week to find is fixed: in three runs out of four, the first room came up without " +
          "its walls and floor, with the town outside showing through. The game uploads the positions of its " +
          "map pieces with one GPU copy job whose destination spans all of its GPU memory; we handed the GPU " +
          "that memory in several separate pieces, so every write that landed in a later piece was silently " +
          "lost. Which pieces lost their data depended on where the game had put them that run. The memory is " +
          "now handed over as one piece, and a write that still falls outside is counted and reported. " +
          "Nine runs out of nine draw the room.",
        "With that, the Hunter can leave the first room: through the door, down the stairs and into the " +
          "clinic's hall, at 29 to 30 frames per second.",
        "New tools from the hunt: a count of every system call a game makes and what it returned, a report of " +
          "which threads are blocked on what, and a per-draw list that lets two captured frames be compared " +
          "mesh by mesh.",
        "inFAMOUS Second Son and God of War (2018) are unchanged and have not been measured again since.",
      ],
      next: [
        "Bloodborne: further into the game (the first enemy, the streets outside)",
        "Bloodborne: lighting on characters' faces",
        "inFAMOUS: measure again, the dash glitch",
      ],
    },
    pipeline: [
      { step: "Parse", text: "Read the decrypted executable: segments, imports by NID, relocations, TLS." },
      { step: "Patch", text: "Rewrite raw syscalls and fs: thread-pointer accesses into calls to the runtime." },
      { step: "Link", text: "Emit a native .exe bound to clean-room libraries, one per system module." },
      { step: "Run", text: "Process GPU command buffers ourselves; translate GCN shaders to SPIR-V for Vulkan." },
    ],
    // stage: 0 boots, 1 renders, 2 in game, 3 playable
    games: [
      { title: "inFAMOUS Second Son", stage: 2, point: "In game (tutorial area), rendered", fps: "~20 fps",
        open: ["A glitch while dashing", "Shadows differ from real footage in places", "Performance"] },
      { title: "Bloodborne", stage: 3, point: "Playable in the first area: through Iosefka's clinic, rooms drawn every run", fps: "~30 fps (the game's limit)",
        open: ["Not tested beyond the clinic yet", "Characters' faces too dark"] },
      { title: "God of War (2018)", stage: 0, point: "Boots, starts its GPU work", fps: "—",
        open: ["Missing GCN shader instructions", "One unnamed library function"] },
    ],
    areas: [
      { name: "Relinking, boot, threads, memory, files, clocks", state: "Working", tone: "good" },
      { name: "GPU: command processing, GCN → SPIR-V, Vulkan", state: "Working, many gaps", tone: "work" },
      { name: "Audio output, ATRAC9 decoding", state: "Partial", tone: "work" },
      { name: "Controllers (DualSense, Xbox-style, keyboard)", state: "Working", tone: "good" },
      { name: "Save data, local trophies, PlayGo", state: "Working", tone: "good" },
      { name: "Online services", state: "Offline only", tone: "muted" },
    ],
    stack: ["C++", "Vulkan", "Python tools", "GPL-3.0"],
    legal:
      "MRKS4 is not affiliated with, endorsed or sponsored by Sony Interactive Entertainment. \"PlayStation\" and " +
      "\"PS4\" are trademarks of Sony Interactive Entertainment Inc., used only to describe compatibility. Game " +
      "titles are trademarks of their owners. The project contains no games, firmware, keys or SDK files.",
  },
];
