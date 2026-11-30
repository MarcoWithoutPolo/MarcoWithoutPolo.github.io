# Project status

One page with the current state of each project: a short overview, the latest status update,
and project-specific progress. Each project has its own theme, and the page fades slowly between
themes when you switch.

Plain HTML, CSS and JavaScript; no build step and no external requests.

- `data/projects.js`: everything the page says about each project (edit this for a status update).
- `data/mrks4.js`, `data/mrks4.json`, `data/mrks4-badge.json`: MRKS4 library numbers, generated.
- `tools/mrks4_stats.py`: regenerates them from an MRKS4 checkout's `docs/debt/` trackers:

  ```sh
  python tools/mrks4_stats.py --repo <path to MRKS4>
  ```

  `.github/workflows/update-stats.yml` runs it daily against the public MRKS4 repository.

Run locally: `python -m http.server 8765`, then open http://localhost:8765.
Link straight to a project with `#plenum` or `#mrks4`.
