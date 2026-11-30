(() => {
  const projects = window.PROJECTS;
  const stats = window.MRKS4_STATS;
  const root = document.documentElement;
  const view = document.getElementById("view");
  const switcher = document.getElementById("switcher");
  const foot = document.getElementById("foot");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const THEME_COLOR = { plenum: "#0d0b1a", mrks4: "#0a0c0d" };
  const STAGES = ["Boots", "Renders", "In game", "Playable"];

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const num = (n) => n.toLocaleString("en-US");
  const fmtDate = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const pill = (s) => `<span class="pill ${esc(s.tone)}">${esc(s.label)}</span>`;

  // ---------- switcher ----------
  switcher.innerHTML = projects.map((p) => `
    <button class="tab" role="tab" id="tab-${p.id}" data-id="${p.id}" aria-controls="view" aria-selected="false" tabindex="-1">
      <span class="tab-top"><span class="tab-name">${esc(p.name)}</span>${pill(p.state)}</span>
      <span class="tab-kind">${esc(p.kind)}</span>
    </button>`).join("");
  const tabs = [...switcher.querySelectorAll(".tab")];
  switcher.addEventListener("click", (e) => { const t = e.target.closest(".tab"); if (t) go(t.dataset.id, true); });
  switcher.addEventListener("keydown", (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0 || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const n = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    tabs[n].focus();
    go(tabs[n].dataset.id, true);
  });

  // ---------- shared pieces ----------
  // Decorative hero art, one per project.
  function emblem(id) {
    if (id === "plenum") {
      const n = 7, r = 118, nodes = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        nodes.push([160 + r * Math.cos(a), 160 + r * Math.sin(a)]);
      }
      return `<svg class="emblem council" viewBox="0 0 320 320" aria-hidden="true">
        <circle cx="160" cy="160" r="${r}" class="ring-line" />
        <g class="spin">${nodes.map(([x, y], i) => `
          <line x1="160" y1="160" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="spoke" style="animation-delay:${i * 0.6}s" />
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" class="node n${i % 3}" />`).join("")}</g>
        <circle cx="160" cy="160" r="30" class="core" />
        <circle cx="160" cy="160" r="30" class="core-pulse" />
      </svg>`;
    }
    return `<div class="emblem relink" aria-hidden="true">
      <div class="relink-head"><span>; PS4 executable</span><span>; native .exe</span></div>
      <div class="relink-row"><code>syscall</code><i>→</i><code>call runtime.syscall</code></div>
      <div class="relink-row"><code>mov rax, fs:[0]</code><i>→</i><code>call runtime.thread_ptr</code></div>
      <div class="relink-row"><code>call [nid:1jfXLRVzisc]</code><i>→</i><code>libkernel!sceKernelUsleep</code></div>
      <div class="relink-row"><code>v_add_f32 v0, v1, v2</code><i>→</i><code>OpFAdd %v0 %v1 %v2</code></div>
      <div class="relink-foot"><span class="cursor"></span> relinked · nothing skipped silently</div>
    </div>`;
  }

  function hero(p) {
    return `<div class="hero"><div>
      <div class="eyebrow">${esc(p.kind)}</div>
      <h1>${esc(p.name)}</h1>
      <p class="tagline">${esc(p.tagline)}</p>
      <p class="overview">${esc(p.overview)}</p>
      <div class="links">${p.links.map((l) => `<a class="btn${l.primary ? " primary" : ""}" href="${esc(l.href)}">${esc(l.label)} <span aria-hidden="true">→</span></a>`).join("")}</div>
      <div class="chips">${p.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>
      </div>${emblem(p.id)}</div>`;
  }

  function update(p) {
    const u = p.update;
    return `
      <article class="card update">
        <div class="update-head">${pill(p.state)}<span class="update-date">Status update · ${fmtDate(u.date)}</span></div>
        <h3>${esc(u.title)}</h3>
        ${u.body.map((b) => `<p>${esc(b)}</p>`).join("")}
        <div class="next"><span class="next-label">Next</span><ul>${u.next.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>
      </article>`;
  }

  // ---------- plenum ----------
  function plenum(p) {
    return `
      ${hero(p)}
      <section class="split">
        ${update(p)}
        <div class="facts">${p.facts.map((f) => `
          <div class="card fact"><div class="fact-k">${esc(f.k)}</div><div class="fact-v">${esc(f.v)}</div><div class="fact-s">${esc(f.sub)}</div></div>`).join("")}
        </div>
      </section>
      <section>
        <h2>Three ways to work</h2>
        <div class="modes">${p.modes.map((m) => `<div class="card mode"><h3>${esc(m.name)}</h3><p>${esc(m.text)}</p></div>`).join("")}</div>
      </section>
      <section>
        <h2>Works with <span class="h2-note">through each tool's own signed-in CLI; Plenum never asks for keys</span></h2>
        <div class="agents">${p.agents.map((a) => `<span class="agent">${esc(a)}</span>`).join("")}</div>
      </section>`;
  }

  // ---------- mrks4 ----------
  function libraries() {
    if (!stats) return `<p class="lib-note">Library numbers are not generated yet: run <code>python tools/mrks4_stats.py</code>.</p>`;
    const s = stats.summary;
    const pct = Math.round((s.implemented / s.functions) * 100);
    const libc = stats.libraries.find((l) => l.bundled);
    return `
      <div class="card lib-summary">
        <div class="ring" style="--p:${pct}"><div><div><strong>${pct}%</strong><small>implemented</small></div></div></div>
        <div class="lib-stats">
          <div><b>${num(s.libraries)}</b><span>system libraries the tested games use</span></div>
          <div><b>${num(s.implemented)}<span style="font-size:.6em"> / ${num(s.functions)}</span></b><span>functions implemented and tested</span></div>
          <div><b>${num(s.libraries_complete)}</b><span>libraries complete</span></div>
        </div>
      </div>
      <div class="lib-tools">
        <div class="filters" role="group" aria-label="Filter libraries">
          <button type="button" data-f="all" aria-pressed="true">All</button>
          <button type="button" data-f="done" aria-pressed="false">Complete</button>
          <button type="button" data-f="wip" aria-pressed="false">In progress</button>
        </div>
        <div class="lib-legend"><span><i style="background:var(--good)"></i>complete</span><span><i style="background:var(--accent2)"></i>in progress</span></div>
      </div>
      <div class="libs">${stats.libraries.filter((l) => !l.bundled).map((l) => {
        const done = l.implemented === l.total;
        return `
        <div class="lib${done ? " complete" : ""}" data-done="${done}">
          <span class="lib-name">${esc(l.name)}</span>
          <span class="lib-num"><b>${num(l.implemented)}</b> / ${num(l.total)}</span>
          <span class="lib-role">${esc(l.role)}</span>
          <span class="lib-bar" role="img" aria-label="${Math.round((l.implemented / l.total) * 100)}% implemented"><span data-w="${(l.implemented / l.total) * 100}"></span></span>
        </div>`;
      }).join("")}</div>
      ${libc ? `<p class="lib-note">Not counted above: <code>libc</code> (${num(libc.total)} functions). Games ship their own copy, which MRKS4 relinks as is; ${num(libc.implemented)} functions also have native replacements.</p>` : ""}`;
  }

  function mrks4(p) {
    return `
      ${hero(p)}
      <section class="split">
        ${update(p)}
        <div class="card"><h2 style="font-size:1.05rem">Subsystems</h2><div class="areas">${p.areas.map((a) => `
          <div class="area"><span>${esc(a.name)}</span>${pill({ label: a.state, tone: a.tone })}</div>`).join("")}</div></div>
      </section>
      <section>
        <h2>Games <span class="h2-note">tested with copies the developers own; "boots" means the game starts and runs its own code</span></h2>
        <div class="games">${p.games.map((g) => `
          <article class="card game">
            <h3>${esc(g.title)}</h3>
            <p class="game-point">${esc(g.point)}</p>
            <div class="ladder" aria-label="Stage: ${esc(STAGES[g.stage])}">${STAGES.map((_, i) => `<span class="${i < g.stage ? "on" : i === g.stage ? "now" : ""}"></span>`).join("")}</div>
            <div class="ladder-labels" aria-hidden="true">${STAGES.map((s, i) => `<span class="${i <= g.stage ? "on" : ""}">${s}</span>`).join("")}</div>
            <ul>${g.open.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
            <div class="game-meta"><span>${esc(STAGES[g.stage])}</span><span>${esc(g.fps)}</span></div>
          </article>`).join("")}</div>
      </section>
      <section>
        <h2>System libraries <span class="h2-note">regenerated from the project's own trackers${stats ? ` · ${fmtDate(stats.generated)}` : ""}</span></h2>
        ${libraries()}
      </section>
      <section>
        <h2>How it works</h2>
        <div class="pipeline">${p.pipeline.map((s) => `<div class="stage"><b>${esc(s.step)}</b><p>${esc(s.text)}</p></div>`).join("")}</div>
      </section>
      <p class="legal">${esc(p.legal)}</p>`;
  }

  function wireLibraries() {
    const bars = view.querySelectorAll(".lib-bar span");
    requestAnimationFrame(() => requestAnimationFrame(() => bars.forEach((b) => (b.style.width = b.dataset.w + "%"))));
    const group = view.querySelector(".filters");
    if (!group) return;
    group.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      group.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      view.querySelectorAll(".lib").forEach((l) => {
        const done = l.dataset.done === "true";
        l.hidden = b.dataset.f === "done" ? !done : b.dataset.f === "wip" ? done : false;
      });
    });
  }

  // ---------- switching ----------
  let current = null;
  let timer = 0;
  function go(id, user) {
    const p = projects.find((x) => x.id === id) || projects[0];
    if (p.id === current) return;
    const first = current === null;
    current = p.id;
    root.dataset.theme = p.id; // colours fade slowly (registered custom properties)
    document.querySelector('meta[name="theme-color"]').content = THEME_COLOR[p.id] || "#111";
    document.title = `${p.name} · Project status`;
    tabs.forEach((t) => {
      const on = t.dataset.id === p.id;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (user) history.replaceState(null, "", "#" + p.id);

    const paint = () => {
      view.innerHTML = p.id === "mrks4" ? mrks4(p) : plenum(p);
      view.setAttribute("aria-labelledby", "tab-" + p.id);
      foot.innerHTML = `<span>Status pages for projects by <a href="https://github.com/MarcoWithoutPolo">MarcoWithoutPolo</a></span>
        <span>Switch projects with <kbd>←</kbd> <kbd>→</kbd></span>`;
      wireLibraries();
    };
    clearTimeout(timer);
    if (first) {
      root.classList.add("instant"); // no fade on first load, even when the hash picks another theme
      paint();
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("instant")));
      return;
    }
    if (reduced) { paint(); return; }
    view.classList.add("leaving");
    timer = setTimeout(() => {
      paint();
      view.classList.remove("leaving");
      view.classList.add("entering");
      requestAnimationFrame(() => requestAnimationFrame(() => view.classList.remove("entering")));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 420);
  }

  addEventListener("hashchange", () => go(location.hash.slice(1), false));
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select, .switcher") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const i = projects.findIndex((x) => x.id === current);
    go(projects[(i + (e.key === "ArrowRight" ? 1 : -1) + projects.length) % projects.length].id, true);
  });
  go(location.hash.slice(1), false);
})();
