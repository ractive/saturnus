# saturnus

A clean-room emulator of the HP Saturn calculators (HP 48SX/48GX, 49G,
38G/39G/40G, 42S, 27S, 17B/17BII, 28S, 19BII) in Rust: a headless core with
a command line, a web app and a desktop app. MIT, see `AI_NOTICE`.

# Agents
Delegate implementation to Opus agents (`model: opus`) when the work splits
into pieces big enough to repay an agent's start-up reading, such as an
iteration's tasks or a change to one crate; brief them with the iteration
file, the kb docs to read and the acceptance criteria. The main session
reviews. Do small fixes, review fixes and work that leans on what this
session already knows directly.

# Documentation
All project knowledge lives in `./kb/` as markdown with YAML frontmatter.
Read first: `kb/docs/clean-room-rule.md` (non-negotiable),
`kb/docs/architecture.md`, `kb/docs/knowledge-sources.md`,
`kb/docs/test-policy.md`, `kb/docs/open-hardware-questions.md`.
- Decisions: `kb/decision-log.md` holds the decisions already made, and
  `kb/satx/decision-log.md` satx's early ones (up to 2026-10-11; new satx
  entries go in `kb/decision-log.md`); do not re-litigate them, add a dated
  entry to change one. The main log is too large (over 300 KB) to read whole:
  before working on an area, look its decisions up in both logs with
  `hyalo find '<topic>' --glob '**/decision-log.md' --granularity section`,
  then read the hits (`hyalo read <file> --section '<heading>'` or
  `--lines A:B`, as the hints say), plus any entries the task names.
- Iteration plans: `kb/iterations/iteration-N-slug.md`, tasks as checkboxes,
  status `planned` -> `in-progress` -> `completed`.
- Research: `kb/research/`. Backlog: `kb/backlog/`.

Always use `hyalo` for kb interactions, never Read/Grep/Edit on kb files
except for body prose: `hyalo summary`, `hyalo find`, `hyalo read <path>`,
`hyalo set`, `hyalo task toggle`, `hyalo lint`. `.hyalo.toml` sets `dir = "kb"`;
do not pass `--dir`. Follow the hints hyalo prints. `hyalo lint` must be clean
before a PR. Hardware facts live in the public calculator wiki
calculator-knowledgebase (<https://github.com/ractive/calculator-knowledgebase>,
checked out at `~/devel/calculator-knowledgebase/`, also hyalo-driven, its
own clean-room rules in its CLAUDE.md); cite them in code as
`wiki: hardware/timers` and write new findings back there, as commits or
PRs to that repository.

# Rust
- Edition 2024, stable. Windows, Linux, macOS; the core crate must build for
  `wasm32` (no I/O, no threads inside it).
- While working, run only the tests a change touches. Once before a PR, in
  order: `cargo fmt`, `cargo clippy --workspace --all-targets -- -D warnings`,
  `cargo test --workspace -q`, `cargo deny check` (`just gates` runs all CI
  checks; `just web-test-full DIR` the web e2e). After review fixes, only the
  affected tests; see `kb/docs/test-policy.md`.
- No `.unwrap()`/`.expect()` outside tests; `anyhow::Context` with `?`.
- Test policy in `kb/docs/test-policy.md`: instruction unit tests, ROM-gated
  integration tests in several crates that skip unless `SATURNUS_ROM_DIR` is
  set (`just rom-tests DIR` runs them all), differential script against
  saturnng.

# satx
The transfer tool (Kermit and XModem to real calculators, Filer to the
HP 100LX/200LX): `crates/satx-core` (library), `crates/satx-cli` (the `satx`
binary), and the sans-IO protocol crates `crates/kermit-proto`,
`crates/xmodem-proto` and `crates/filer-proto`, which must build for
`wasm32`. Its kb is `kb/satx/` (early decisions in `kb/satx/decision-log.md`);
its backlog items are `kb/backlog/satx-*`.
- The oracle is saturnng in Docker (`tools/saturnng-oracle/`, the black box
  `kb/docs/clean-room-rule.md` allows) with the serial port on TCP. Ports
  4848-4852 belong to its containers (`just satx-oracle-up`); our own
  serial bridges use 4860-4869.
- The HP 100LX/200LX's Filer oracle is BSD Filer in Docker (`tools/filer-oracle/`, a 1996 Filer
  server emulator, run as a black box) on port 4853; it sends no error
  codes, so error cases are tested against filer-proto's own server.
- `SATX_E2E_ADDR` gates satx-core's e2e suite: `tcp://localhost:4848` for
  the oracle, `saturnus://MODEL@ROM` for saturnus in process
  (`just satx-e2e-saturnus 49g` takes the ROMs from `SATURNUS_ROM_DIR`,
  else `roms/`). `scripts/satx-e2e-cli.sh` is the CLI's script.

# Browser checks
Look at pages, take screenshots and try interactions with `ff-rdp` (Firefox
over the remote debugging protocol: `ff-rdp launch --headless`, then
`navigate`, `click`, `screenshot`, `geometry`, `responsive`, `a11y`; see
`ff-rdp --help`), not with ad-hoc headless Chrome scripts. The committed
page tests in `web/test/` keep their Chrome helper (`chrome.mjs`, run in CI).
Problems found in ff-rdp go to `~/devel/ff-rdp/kb/backlog/issues/` as an
issue file in that folder's format.

# PR discipline
One iteration = one branch (`iter-N/short-description`) = one PR. Self-review
the diff. Commit messages end with a
`Co-Authored-By: <model> <noreply@anthropic.com>` line that names the model
that wrote the commit, an agent's own model for an agent's commit. Never
commit ROMs, state files or secrets. Every commit's author
email is james@ractive.ch (CI's `commit-email` job; only dependabot is
exempt): check `git config user.email` in a new worktree.
