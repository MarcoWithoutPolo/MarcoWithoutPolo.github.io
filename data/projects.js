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
      "A desktop app that turns the AI coding CLIs you already use into one team. Say what you want done in a " +
      "folder: one AI works on its own branch and your tests run after every turn. When it runs out of usage, the " +
      "next one carries on from where it stopped. Nothing reaches your branch until you apply it.",
    links: [
      { label: "Repository", href: "https://github.com/MarcoWithoutPolo/plenum" },
      { label: "Download 1.5.0", href: "https://github.com/MarcoWithoutPolo/plenum/releases/latest", primary: true },
    ],
    facts: [
      { k: "Latest release", v: "1.5.0", sub: "1 Dec 2026" },
      { k: "AIs it drives", v: "7", sub: "CLIs you sign in to yourself" },
      { k: "Platforms", v: "3", sub: "Windows · macOS · Linux" },
      { k: "Kanban benchmark", v: "12/12", sub: "hidden checks, 11 min" },
    ],
    update: {
      date: "2026-12-01",
      title: "1.5 Relay: when one AI runs out, the next carries on",
      body: [
        "A relay is a conversation in a folder. The AI you picked works on its own branch. If it hits its usage " +
          "limit halfway, the next one in your order continues with the same files and a brief of everything so far.",
        "When the work is done, an AI from another company checks the whole change and leaves notes: must fix, " +
          "should fix, small. You choose which ones to send back. Any step can be rewound.",
        "Versions 1.1 to 1.4 made it simpler to start (a folder, a goal, Start), fitted checks to the screens a " +
          "web project is made for, added attachments and Ctrl+K search, and brought reports with time estimates.",
      ],
      next: [
        "Code-signed installers for Windows and macOS",
        "Hands-on testing of the macOS and Linux builds",
      ],
    },
    modes: [
      { name: "Relay", text: "One conversation, any number of AIs. The next one takes over when a limit hits." },
      { name: "Lanes", text: "For big goals: a planner splits the work, tasks build in parallel, and a different AI reviews." },
      { name: "Council", text: "One question to every AI at once, then a merged answer that shows where they disagree." },
      { name: "Chat", text: "Talk to any of them, and switch models mid-conversation." },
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
      date: "2027-01-01",
      title: "Bloodborne plays solidly in its first areas: props no longer pop in and out",
      body: [
        "Bloodborne was played by hand through the clinic, past the first enemy and around the Hunter's " +
          "Dream, at 29 to 30 frames per second. Four faults that showed up in those sessions are fixed.",
        "Props appeared for a moment and vanished, and the tall pillars around the Hunter's Dream were " +
          "missing. The game asks the GPU how many pixels of a box around an object are visible and hides " +
          "the object when the answer is zero. We counted correctly, but the count never arrived in the " +
          "game's memory: it was written to the same bytes as the block's fill with no order between the " +
          "two writes, and the fill won. Every object the game tested was hidden two frames after it came " +
          "into range. In a walk through the Hunter's Dream, all 24,858 non-zero counts read as zero " +
          "before the fix and none after.",
        "Textures and props came and went, and an enemy turned black for a second. The game reuses a " +
          "frame's memory after at most a tenth of a second, and our GPU queue could run further behind " +
          "than that. Submitting a frame now waits while the queue is far behind, so the game sees a slow " +
          "GPU instead of one that draws from memory it has already rewritten. End-of-work markers that " +
          "would land in memory the game has since reused are left out.",
        "Props that were missing until the camera came close are drawn: sixteen vertex shaders that " +
          "write clip distances are now translated.",
        "Frames now arrive evenly. Bloodborne makes a frame in a little under two screen refreshes and " +
          "does not ask for a 30 Hz flip rate, so about one frame in four stayed up for one or three " +
          "refreshes, the uneven pacing the game is known for on the console. A title running near 30 " +
          "frames per second is now held to every second refresh: about 145 frames in 150 stay for exactly " +
          "two, at the same frame rate. Faster and slower titles are left alone.",
        "Every shader in these areas is now translated, and the small shadow cubes of point lights are " +
          "assembled (they were replaced by a stand-in).",
        "A new tool found the first of these: a per-draw trace cheap enough to leave on while playing, " +
          "which also shows each visibility count next to what the game's memory held.",
        "inFAMOUS Second Son is back near 30 frames per second (about 29 at the docks, from 18). A " +
          "change made in December for Bloodborne had halved it: GPU-written memory was no longer kept " +
          "in video memory. That is on again, with three repairs for buffers a game declares far " +
          "larger than it reads. God of War (2018) is unchanged and has not been run again.",
      ],
      next: [
        "Bloodborne: further into Yharnam",
        "Bloodborne: short hitches while the game streams map pieces from disk",
        "inFAMOUS: the dash glitch (a black shape when the dash starts), the last third of its speed",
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
      { title: "inFAMOUS Second Son", stage: 2, point: "In game (tutorial area), rendered", fps: "~29 fps",
        open: ["A glitch while dashing", "Shadows differ from real footage in places", "Performance"] },
      { title: "Bloodborne", stage: 3, point: "Playable in the first areas: the clinic, the first enemy, the Hunter's Dream", fps: "~30 fps (the game's limit)",
        open: ["Not tested beyond the first streets yet", "Short hitches while map pieces stream in", "Characters' faces too dark"] },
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
