# The Saturnus app

The app is one HTML document, `index.html`, with a home page (the
calculators this browser keeps) and two views, **Calculator** and
**Files** (moving files between calculators and the computer), reached
by routes in the address's hash. It is a static page around the
WebAssembly build of the Saturnus core (`crates/saturnus-web`, bindings
over `crates/saturnus-host`): plain HTML, CSS and ES modules, no
framework or bundler. The same page is the front end of the desktop app
(`crates/saturnus-tauri`, see the main README), with Calculator and
Files in one window.

## Structure

The page never touches the calculator's core directly. It talks to a **backend**
in the command/event protocol of [`protocol.md`](protocol.md):

- `main.js`: the shell. The routes (`router.js`, pure):
  - `#/`: the home page (`home.js`, `home.css`);
  - `#/calculator` and `#/calculator/<model>`: Calculator (on that model);
  - `#/files` and `#/files/<model>`: Files, its left pane on that model's
    running calculator (as Calculator's "Files" link and the home page
    ask);
  - no route: the last calculator's route when the home page's "Start
    the last calculator when the app opens" is on and its ROM is still
    kept (read from the ROM store directly in the browser,
    `tx/kept-roms.js` `keptStart`; from the app's slots in the desktop
    app), else the home page.

  A view's module is imported and mounted on its first visit
  (`mountCalculator`, `mountFiles`), then hidden and shown, never
  unmounted: in a hidden view the calculator keeps running and a
  transfer goes on. When shown, a view's root is un-hidden first and
  then told (`setShown(true)`: the widths fitted, a running tour placed
  again); when hidden, its toast and its open modal dialogs close first.
  Back and forward follow `hashchange`; Calculator's model is written
  into its route (`replaceState`), so a reload opens it again. The
  service worker is registered here, for the document.

  The home page is where calculators are chosen, given a ROM and
  removed. It lists the kept ROMs, each with Calculator, Files (48SX,
  48GX, 49G) and a ⋯ menu (Change ROM…, Download again… in the desktop
  app, Remove…), the running ones marked "Running" (the hub's `engines`,
  asked only once the hub runs). "Add an emulated calculator" lists the models
  without a ROM, with Choose… and where to get the ROM (the hpcalc.org
  link in the browser, Download… in the desktop app). Below them come
  the notice of what a choice found and its offers, "Connect a
  calculator" (Files' connect dialog, or a line saying why the browser
  cannot), and the ROM settings: start the last calculator, Keep
  permanently (whether the browser keeps the ROMs for good) and Remove
  ROMs…. In the browser its ROM commands (`home-roms.js`) go through the
  hub as a connection of their own (before the first command the list
  is read from the ROM store directly, so no wasm loads for it); there
  `chooseRom` keeps the ROM without booting it (`boot: false`) and names
  the model to open. In the desktop app they go through the document's
  TauriBackend, whose dialog chooses and boots. A kept ROM opens its
  calculator (`#/calculator/<model>`); choosing one stops no other
  calculator. Calculator's panel shows its calculator, read only, with
  "Switch calculator" (`#/`); without one, the display and the memory
  view say so and link home. Tests: `romrows-page.test.mjs` (the ⋯,
  Add an emulated calculator, the removals), `nav-page.test.mjs`, `overflow.test.mjs`
  (the home page at every width, the offer to keep a ROM).
- `backend.js`: `WorkerBackend` runs the wasm core in the calculators'
  hub (`worker.js` over `hub.js`, a plain module Worker, one for the
  document; this view is one connection to it over a MessagePort of its
  own, shared with Files: one live calculator per model, see "Shared
  calculators" below); `TauriBackend` sends the same commands to the desktop
  app's native core (`invoke`) and hears the same events (`listen`). The
  page picks Tauri when `window.__TAURI__` exists, and has one
  `TauriBackend` for the document behind `native-hub.js`:
  Calculator's requests and Files' (`nativeHub().client("tx")`, its
  HubDevice) share the one native calculator, the memory watch and the
  visibility merged across them as `hub.js` does per connection
  (`protocol.md`, "Shared calculators"; tests: `native-hub.test.mjs`
  with a fake app, `tx-tauri.test.mjs` in Chrome). Both have the same
  methods; the differences (a file input or a native file dialog for the
  ROM, IndexedDB or files for states) stay inside them.
- The host owns the calculator, paces it against the wall clock and pushes
  events: `frame` (the packed LCD, annunciators, contrast) only when the
  display changed, `keys` when the keys down changed, `status` when the
  model, Run/Pause, a halt, the speed or the run loop changed, and
  `serial` with what the calculator sent on its serial port once a page
  holds it (`serialOpen`, `serialWrite`, `serialClose`; Files' emulated
  calculator, `protocol.md`, "The serial port").
- `store.js`: one `EventTarget` with the page's state, fed by the
  backend's events and the controls (one-way: event, store, components).
- `components/`: framework-free Web Components in the light DOM
  (`display: contents`, so `style.css` lays them out as before):
  `<sat-calculator>` (the skin, LCD, pointer and computer keyboard, the
  empty state without a ROM; its pure rules in `norom.js`, the contrast
  mapping and the ON + / ON - step in `contrast.js`, the fullscreen
  face's crop and scale in `edge.js`), `<sat-controls>` (the panel's controls and status line),
  `<sat-about>` (the About panel), `<sat-explorer>` (the memory view,
  with its Reference tab), `<sat-palette>` (the command
  palette), `<sat-shortcuts>` (the keyboard shortcuts dialog, over
  `bindings.js`: the rebindable keys, their defaults, matching, labels
  and warnings, tested by `web/test/bindings.test.mjs`), `<sat-tour>`
  (the tour, below, over the steps of `tour.js`). They render from
  the store and act only through the backend.
- `romstore.js`: the worker's ROM slots over IndexedDB (`romSlots`,
  `bootModel`, `chooseRom`, `forgetRom`, `romSettings`), identifying and
  assigning with the wasm core's `identify_rom` and `plan_roms`, the same
  rules the desktop app runs natively; tested by `web/test/` with a fake
  store, including a store that refuses.
- `memory.js`: the memory view's reads. While the memory view is open it asks
  the host to watch the user memory and reads the tree, the stack and the
  flags into the store after each `memoryChanged`; it never polls.
  `writes.js`: the memory view's writes (store a file, also dropped on a
  directory; save a variable as a file; rename, purge, create a directory,
  change directory, set or clear a flag), one at a time, each a hidden Kermit transaction
  on the host (`protocol.md`, "The user memory, written"); the busy
  overlay and the result's message through the store. Tested by
  `web/test/writes.test.mjs` with a fake backend. `actions.js`: which
  actions the memory view offers for what it shows (the primary button,
  the "⋯" menu, the context menu), a pure function tested by
  `web/test/actions.test.mjs`; `shared/components/menu.js`: the menu
  itself (placement, keys); `shared/resize.js`: the drag, keys and
  double-click of every resize handle.
  `shared/objects.js`: the text forms and previews of calculator objects;
  `objects.js`: the memory view's variable search and the rows of the
  flags panel; pure functions tested by `web/test/` (`just web-test`,
  Node's test runner, no dependencies).
- `shared/`: what Calculator and Files share
  (`kb/docs/saturnus-tx.md`): the components `menu.js`, `confirm.js`,
  `toast.js`, `note.js`, `icons.js` (and the sprite it loads,
  `shared/icons.svg`), and Files' `device-tree.js` and
  `device-list.js` over the Device interface of `shared/device.js`, in
  `shared/components/`; the
  modules `theme.js`, `theme-boot.js`, `models.js` (the model order and
  titles), `resize.js`, `radiogroup.js`, `disable.js`, `graphic.js`,
  `objects.js` (the text forms), `png.js` (a PNG made and copied),
  `dom.js` (`el`), `storage-names.js` and `site-links.js` (the links
  between the pages, below); `tokens.css`, the design
  tokens and base rules (buttons, the segmented control, the switch),
  and `components.css`, the page's visual language (the section and its
  card of rows, the toolbar, the input, the badge, the tabs, the empty
  state, then the dialog, menu, toast and note), documented at its top
  and used by the side panel, the memory view, the home page and
  Files; loaded in that order before `style.css`. `web/site.sh` and
  the desktop app's `build.rs` take `shared/` with the rest of the page.
- `flags.json`: what each system flag means per model, generated from the
  hardware wiki by `scripts/flags-json.py` (`just flags`), as `about.json`
  is by `scripts/about-json.py`; the multi-flag fields' plain texts and
  named settings come from the knowledge base's `hardware/system-flag-fields` page.
- `reference.js`: the command reference in the page: the lookup rules of
  `saturnus ref`, the palette's ranking, its Enter rule and the ROM menu
  tree, pure functions over `commands.json`; `palette.js`: the palette's
  model without the DOM (`PaletteModel`: query, rows, selection, the
  command line's state, what choosing sends) and the `ReferenceLoader`
  that fetches the data once; `components/entry-view.js`: one command's
  entry as DOM, shared by the palette and the Reference tab. Tested by
  `web/test/reference.test.mjs` with a fake backend.
- `commands.json` (541 KB, 101 KB compressed): the reference data folded
  from `data/commands/` by `scripts/commands-json.py` (`just commands`;
  `--check` in `just lint` and CI keeps it current). It lives in `web/`
  like `about.json` and `flags.json`, so `web/site.sh` ships it with the
  site and the desktop app embeds it with the rest of the page
  (`frontendDist`); it is fetched only when the palette or the Reference
  tab first opens.
- `app.js`: the calculator view's composition root,
  `mountCalculator(root, {shown})` (nothing runs at import): picks the
  backend, connects it to the store and the components, and keeps the
  view's chrome (side panel and memory view with their resize handles,
  sheet, fullscreen), the app's shortcuts and the preferences. The
  layout's classes (`panel-hidden`, `layer-open`, `sheet-open`, ...) are
  on the view's root `#calculator-view`, not on `body`; `style.css`'s
  rules are under `:where(#calculator-view)` (but the root's, the logo's
  colours and the notices put into `body`), so they reach no other view.
  `main.js` mounts it on its first visit (`#/calculator`).
- `view.js`: the mounted view's root and `shown()`. Every document- or
  window-level handler of the view (keys, paste, drops, the palette's,
  the shortcuts dialog's and the tour's keys, resize) asks `shown()`
  first; a hidden view is not unmounted and its calculator keeps
  running. `setShown(on, {visibility})` on what `mountCalculator`
  returns tells the view it was shown or hidden. A toast goes into the
  view that has the focus (`data-view` on its root), else the view
  shown, and is closed when its view is hidden; the status line's error
  is cleared only by an action in its own view (`status.js`).
- `pwa.js`: the page as an installed app (below): registers the service
  worker (for the document, from `main.js`) and offers its updates, keeps the screen on through a long
  computation, offers persistent storage for the kept ROMs
  (`StorageChoice`, after a ROM is kept, never on load).
- The key queue (hold times, gaps, typed letters through alpha and the
  shifts) is Rust in `crates/saturnus-host/src/host.rs`, shared by the
  Worker (compiled to wasm) and the desktop app (native), so both hosts
  time keys identically in emulated time.

## Build and serve

```sh
cargo install wasm-pack          # once; needs the wasm32-unknown-unknown target
./build.sh                       # wasm-pack build --target web into ./pkg (gitignored)
python3 -m http.server 4860      # any static file server works
```

Open http://127.0.0.1:4860/. Browsers do not load ES modules or wasm from
`file://`, so a server is needed. Served from `web/` the page has no
service worker and no manifest (they are the site's, below); to try the
installed page, serve the site: `./site.sh /tmp/site && python3 -m
http.server 4860 -d /tmp/site` (localhost counts as secure).

The views link each other by their routes, in the same document: the
brands go to the home page (`#/`), Calculator's panel link "Files" and its
palette command "Open Files" to Files (`#/files/<model>` on the running
calculator when Files can reach it: a kept ROM's 48SX, 48GX or 49G,
`shared/site-links.js` `connectModel`; else `#/files`), Files' header
link "Calculator" to `#/calculator`, its pane's "Show in Calculator" to
`#/calculator/<model>`, and Calculator's chip "Connected to Files · Show"
to `#/files/<model>`. Files connects its left pane the way "Add an
emulated calculator" does with that kept ROM, asking nothing when the
pane is empty or shows a folder; a pane connected to another calculator
(a cable, a private emulated one) is replaced only after a question.
When either pane already shows that calculator (that pane becomes the
active one), or the left pane is joining it, nothing happens. For a model
it cannot reach, Files says why (`refusalText`: an aplet model, no serial
port, no kept ROM). The home page links the landing page
(`data-site="landing"`: `../` on the site, `landing/` served from
`web/`; `applySiteLinks`) and the docs' command reference
(`data-site="commands"`: `../docs/commands/` on the site, the site's
own address served from `web/`, which has no docs); Search offers it as
"Command reference", in a new tab on the model shown. In the desktop app the links to the landing
page and the docs are hidden (and Search has no "Command reference"); the home page, the brands' links to it and the links
between Calculator and Files are there as in the browser.
Tests: `site-links.test.mjs` (the hrefs, the routes, the start),
`nav-page.test.mjs` (the links, the home page, back and forward, no
reload, the desktop app), `tx-shared.test.mjs` (the link on the running
48GX, Files' left pane on it, asked again: nothing; connected again after
a disconnect).

## Installed app (offline)

The published site is installable ("Add to Home Screen", Chrome's
Install): `web/site.sh` adds what lives in `web/pwa/`:

- `manifest.webmanifest` (the one app, "Saturnus"; standalone, any
  orientation, relative URLs so it works under `/saturnus/app/`), the icons in `pwa/icons/` drawn from
  `logo.svg` by `pwa/icons.sh` (committed PNGs: plain, maskable, Apple's
  touch icon), and `pwa/head.html`, the manifest link and Apple's tags,
  inserted into the site's `index.html`.
- `sw.js`, the service worker: `pwa/sw.js` behind `BUILD` (a hash over
  every other file of the site) and `FILES` (their list), both written by
  `site.sh`. It precaches every file at install, fetched past the HTTP
  cache, into `saturnus:<scope path>:<BUILD>`, answers those files and the page's
  navigation from that cache and lets everything else through uncached.
  A new deploy is a new build: the browser finds it on the next open (or
  when the installed app returns from the background), installs it beside
  the old one and waits. A page nobody has touched yet takes it at once
  and reloads; a page in use shows a notice instead, because reloading
  restarts the calculator; otherwise the new build starts once every page has closed.
  The worker takes over only when the page asking is the only one open
  (other pages keep their build: taking over would hand them the next
  build's files mid-session); it claims pages only on the first install.
  This scope's older caches go when the new build takes over (another
  deployment on the same origin keeps its own), so the glue JS and the
  wasm always come from one build. `web/test/site.test.mjs` checks the
  list against the built site and the hash against a changed file;
  `web/test/sw.test.mjs` the take-over and the caches.
- Registered only over HTTPS or on localhost, never in the desktop app
  (which embeds none of `web/pwa/`; the Tauri test `frontend` checks).
- Persistent storage for the kept ROMs is asked for in context, never on
  load (Firefox turns `navigator.storage.persist()` into a prompt with no
  reason given). At load the page only reads `persisted()`. Right after
  the user picks, drops or downloads a ROM, and only if storage is not
  already persistent, a notice at the bottom asks "Keep this ROM on this
  device?"; "Keep it" calls `persist()` inside the click and shows the
  browser's answer in one line. "Not now" and a refusal are remembered
  (`saturnus.storageAsk` in localStorage) and the notice not shown again.
  The home page's notice sits under its calculators, and its ROM
  settings say whether the ROMs are stored permanently, with "Keep
  permanently" while they are not. Without it the browser may clear them
  when space runs low, and Safari after seven days without a visit unless
  the page is on the home screen. Not in the desktop app.
- While the calculator computes for more than 5 s (the run loop's
  `frame`, not asleep waiting for a key) the screen is kept on with the
  Screen Wake Lock API where there is one, and let go when it sleeps.
- Keys held by a finger, the mouse or the keyboard are released when the
  page goes to the background or loses the focus.

## Layout

The calculator is the page: it fills the window's height, or its width on a
narrow screen. On a wide window the controls sit in a side panel on the
left, which the `‹` button hides (a `☰` button brings it back; the choice is
remembered). Below 760 px the panel becomes a sheet that drops down from a
compact top bar, which also carries the palette, the memory view and
fullscreen as icon buttons.

On a wide window Edit, Search and the memory view's toggle are one
small toolbar of icon buttons in the top right of the stage. Search's
key (⌘K, Ctrl+K off a Mac; rebindable) shows under its icon on hover
and keyboard focus, in its tooltip "Search (⌘K)", and in the palette's
header beside esc.

The look is a small set of design tokens in `shared/tokens.css`
(colours for both schemes, type sizes, a 4 px spacing rhythm, radii,
three elevation levels, durations that go to zero under
`prefers-reduced-motion`, the target sizes) with the base rules, loaded
before `style.css`, and every rule after them combines tokens. Icons are
one SVG sprite, `shared/icons.svg`, which `shared/components/icons.js`
fetches once and puts into the page (`loadIcons`), and references; Files uses the
same file. Controls are 32 px tall with a
mouse and 44 px with a finger (`pointer: coarse`), list rows 26 and 40;
the page keeps out of the device's safe areas (the notch, the home
indicator). On a phone the About and keyboard shortcuts dialogs are full
sheets, and keyboard hints (`.kbd-hint`) are hidden where there is no
hover. `web/test/overflow.test.mjs` opens every view at 360, 390, 430,
768 and 1280 px in headless Chrome with touch emulation and fails on any
horizontal overflow (it skips without Chrome; `just web-audit` makes
that a failure).

**Fullscreen** shows the calculator alone, edge to edge: the case is
dropped and the skin cropped to its face (the plates, the window, the logo
and the keys), scaled to the screen's width or height, on the case's
colour. It uses the browser's Fullscreen API, or where the page cannot have
one (the iPhone) lays the calculator over the page, which in the installed
app is the whole screen. The `✕` in the top right corner or the panel's
button leaves it; the search icon in the top left corner, or a swipe down
on the display, opens the command palette. A finger held on a key holds
it; there is no context menu, selection or double-tap zoom on the
calculator. Escape leaves fullscreen in every browser; in Chromium the page locks
Escape so it keeps working as ON, and holding Escape leaves instead. The
`` ` `` key is ON everywhere.

## Use

First get the ROM. The ROMs are HP's software, hosted by hpcalc.org with
HP's permission for use with emulators; they are not part of Saturnus,
and Saturnus does not host or pass them on. The home page's New
calculator links each model without a ROM to its download page on
hpcalc.org, in the order of `shared/models.js`, with the file name to
expect in the link's tooltip. Download the zip there, unzip it and
choose or drop the file. The page cannot fetch it itself, as hpcalc.org
sends no cross-origin header; the desktop app downloads it with one
click after asking. The links come from the table of known ROM files in
`crates/saturnus-host/src/romid.rs` through the wasm core's
`rom_download` (`web/test/download.test.mjs`). The 42S, 27S, 17BII, 17B
and 28S ROMs were never published: read them out of your own calculator
(the 28S's over its infrared printer port into an HP 48, wiki:
sources/emu42-pioneer-dump). A 17BII's ROM can also be filmed off its
display (wiki: sources/pioneer-romdump); the 17BII's "No ROM" note
(`norom.js`, `READOUT_NOTES`) names that way too. The 19BII's ROM was
never published either and cannot be read out (it has no memory
scanner): the app says there is no download and that Saturnus has no way
to get it, and runs it from a file you already have. These ROM files are accepted in either of the
two byte orders they come in (wiki: hardware/saturn-models "ROM image
forms").

1. On the home page, Add an emulated calculator, then Choose… the model's ROM file.
   The ROM is read in the page and kept in this browser, per model, so
   you choose it once; choosing it opens that calculator, and a kept
   calculator opens with its Calculator button. The app opens on the
   last calculator when "Start the last calculator when the app opens"
   is on (under the home page's ROMs). Several files may be chosen at
   once, or dropped on the home page (on a model's row: for that model).
   Saturnus recognises each file and gives it to its model. If a file
   fits more than one model, a button lets you choose. Unknown files are
   named and skipped (the rules: `protocol.md`, "ROM slots"), and a
   dropped file that is not a ROM is reported there. The desktop app
   takes ROMs only through Choose… and Download…, and says so when a file
   is dropped.
   Dropped on Calculator, a calculator file (an HP
   transfer header: `HPHP48-`, `HPHP49-`, `%%HP:`, or a `.txt` file that
   is text) is stored in the running 48SX's, 48GX's or 49G's current
   directory, with a toast ("X.hp stored as X in HOME"); any other file
   is reported as not one (ROMs are chosen on the home page).
   A ROM is never uploaded. A kept calculator's ⋯ holds Change ROM…,
   Download again… (the app) and Remove…. Remove… asks first and removes
   that model's ROM (the 39G's and the 40G's together when they share a
   file, the 49G's saved state with its ROM); a calculator that runs
   from it stops, and its display says there is no ROM. While text is
   being typed into that calculator, Remove… is refused and nothing is
   removed. "Remove ROMs…" (it asks
   first) removes them all, with the saved 49G states (which contain the
   ROM).
2. Keys: click or tap the keys of the drawn calculator, or use the keyboard
   (below). With a mouse, Ctrl+click presses left-shift, then the key;
   Alt+click (Option+click on a Mac) presses right-shift, then the key.
   The shift is skipped if it is already on. A model with one shift (38G,
   39G, 40G, 42S, 28S, 27S, 19BII, 17BII, 17B) takes either. While Ctrl or Alt alone is held and the
   calculator has the keys, the labels it reaches light up on the
   calculator. (`shiftclick.js`; the host's key queue decides about the
   shift, `keyDown` with `shift`.) What a model's keys do beyond their
   print (`hiddenkeys.js`, every model's table from its wiki keyboard
   page) goes into the tooltips and, for an unprinted function with an
   empty slot, an italic ghost label, lit like the printed ones, shown while its modifier is
   held, in the key's whole label area (the other shift's label hidden
   meanwhile); a modifier also lights the printed application labels
   whose command menu its shift opens (⌃ on the 48GX, ⌥ on the 48SX).
   A function of a shift held down while the key is pressed (the 49G)
   is a tooltip line only: a modifier click taps the shift. The ON
   key's menu (a long press or a right-click; `onkeys.js`) plays the
   model's ON combinations as held keys, all going down in the same
   instant; a plain press on ON waits for its release there, so a long
   press never sends ON.
3. Screen images (`screenshot.js`): Copy screen and Save screen in the
   panel, their palette commands and shortcuts, and the display's menu
   (a right-click on it, a long press on a phone) take the display as a
   PNG, annunciators included, at 4× with hard pixel edges, in the LCD's
   colours at its contrast or black on white (the panel's "Screen
   images" choice; the menu offers both). Copy puts it on the clipboard;
   where a browser cannot copy images it is saved instead, and the
   status line says so. Save downloads it in the browser and asks where
   in the app (`saveFile`), as `48gx-2026-10-09-0142.png`.
   Screen to a variable… and Screen to stack (beside them in the panel as
   To a variable… and To the stack, in the palette and in the display's
   menu; no default keys, a key can
   be given them) put the display on the calculator as a graphic (GROB,
   131 × 64, no annunciators): the pixels the ROM's LCD→ would give, but
   without running it, so no command line is left. The screen is taken
   when asked for; to a variable, the memory view opens its name field
   in the calculator's current directory (a taken name asks before it is
   replaced; a directory's is refused), to the stack it lands on level 1.
   Both are one hidden write (`storeScreen`, `writes.js`): the 48SX, 48GX
   and 49G only, and not with the command line open; elsewhere the
   buttons and menu items are off and say why.
   Theme (`shared/theme.js`): System follows the device's light or dark
   setting, Light and Dark fix the page's colours (the panel's "Theme"
   choice, kept; the palette's "Theme: …" commands). A fixed theme is
   `data-theme` on `<html>`, set before the first paint by
   `shared/theme-boot.js`; the installed page's bar colour and the desktop
   window's title bar follow it. The drawn calculator keeps its colours.
   The logo (`logo.js`) in the headers and on the case takes the model's
   colours (the table in `style.css`, `[data-logo]`), the running one's,
   else the chosen one's, with a tint where a colour is too faint on the
   panel; `shared/theme-boot.js` sets the colours of the model the page
   will show (the remembered one, else the first in `shared/models.js`'s
   order)
   before the first paint.
4. Buttons that cannot act yet (Reset, Save and Load state, the display
   and screen buttons) say why in their tooltip, such as "Start the
   calculator first" or "No saved state for this model". Reset restarts
   the calculator; its memory is kept. Pausing (stopping
   the calculator's clock) is the command palette's "Pause the
   calculator" / "Run the calculator"; the status line says "paused".
   Choosing a model without a ROM pauses the other model's calculator;
   choosing it again resumes it.
   **Set the clock** (under Reset, and in the command palette) sets the
   calculator's date and time to this computer's. It is there for every
   model with a clock, all but the 42S and 28S, and does what you would
   do on the calculator (`web/clock.js`, `protocol.md` `setClock`): the 48SX,
   48GX and 49G get `→TIME` and `→DATE` typed, in the date order flag
   -42 asks for, and their stack is as it was; the 38G, 39G and 40G get
   `STO▶ TIME` and `STO▶ DATE` in HOME, and the two history lines each
   adds are deleted again (Ans then holds the date); the 27S, 17BII and
   17B go through TIME, SET in their own date and 12/24-hour format and
   back out, leaving the time in the calculator line, as when set by
   hand. A calculator that is busy, off, or has a command line open is
   not typed into: the toast says so ("Finish what you're typing
   first."). **Set the clock on every start** (off by default, kept in
   this browser) sets it after every start and every state loaded, once
   the calculator has slept 1.5 s.
5. The calculator keeps its state, as a real one keeps its memory when
   turned off: about 1 s after the last key (once a computation, typing
   or a transfer has finished), and at once when the page is hidden, the
   page saves the calculator's state automatically. After a reload the
   model starts as it was left: the same stack, variables, mode and
   screen, no "Try To Recover Memory?". An idle calculator is never
   written (the 49G's state contains its 2 MB ROM, in flash memory). A
   kept state that does not fit the ROM (another ROM, an older format) is
   dropped quietly: the model starts with empty memory, and the console
   says why. The command palette's **Start fresh** restarts the model
   with empty memory and forgets the kept state, after asking in the
   page. The rules are in
   `protocol.md`, "Auto-save". This kept calculator is the one Files
   uses too (one live calculator per model, see "Files" below): both
   views show it at once. It runs while any view shows it.
6. Save state keeps one saved state per model, apart from the automatic
   one, which never overwrites it: in this browser, or in the desktop
   app's data folder. It takes one click; the status line says which
   save it replaced ("State saved; it replaces the one from 9 Oct,
   14:02."). Load state asks first ("Load the state saved on 9 Oct 2026,
   16:40?", Load or Cancel); without a save it is off and says so. The
   "⋯" beside them holds **Save state to a file…** (a download named
   `48gx-2026-10-09-1640.sat`, or a save dialog in the app) and **Load
   state from a file…** (a file picker or an open dialog, then the same
   question naming the file). A `.sat` file works in any browser, the
   desktop app and the command line (`saturnus run --load`); the app's
   older `.state` files load too. A 49G state contains the 49G's ROM.
   A state only loads into the model and the
   ROM it was saved from: another model's is refused with its name, a
   file that is not a state says so. All four are in the command
   palette too. See `protocol.md`, "Saved states".
7. Speed: 1×, 2×, 4× or Max. Above 1× the calculator's clock runs fast too;
   at Max the page runs as much emulated time per animation frame as fits
   in about 11 ms of wall time, at most one emulated second per frame, so
   the page stays responsive. The setting is remembered.

Settings, ROMs and saved states stay in this browser; nothing is
uploaded. Where the browser refuses to store (blocked or full storage)
the home page says so, and the ROMs last until the page is closed. The
storage keys are listed under "Stored data" below.

## Keyboard

The panel's **Keyboard shortcuts** link, its own key (Alt+K, ⌥K on a
Mac) and the palette's action of that name open a dialog with every key.
Typed characters are fixed:

| Keys | Calculator |
| --- | --- |
| `a`–`z`, `A`–`Z` | the letter, through the model's alpha mode; lowercase through its shift (the 39G/40G space is alpha + plus). On the 28S straight onto its letter keys, lowercase between two presses of LC; on the 19BII onto its letter keys, lowercase as capitals. Not on the 42S, 27S, 17BII and 17B, which type letters from their ALPHA menus: their skins have no typing data |
| `F1`–`F6` | the six menu keys (the top row Σ+ to XEQ on the 42S) |
| `0`–`9`, `.`/`,`, `+ - * /`, `^`, `'` | as printed |
| `=`, `(`, `)`, `%` | the 27S's, 17BII's and 17B's =, ( and ), and the 17BII's and 17B's %; the 28S's = and (; the 19BII's =, ( ), % |
| `#`, `{`, `[` | the 28S's keys for them (and `,` its comma key) |
| `?`, `$`, `:`, `#`, Insert | the 19BII's keys for them (Insert is INS) |
| `Enter`, `Space`, `Backspace`, `Delete`, arrows | ENTER (INPUT on the 27S, 17BII, 17B and 19BII), SPC (shift + 2 on the 38G, which has no SPC key), ⬅, DEL, the cursor keys |

The calculator keys a computer has no key for and the app's actions are
shortcuts (`bindings.js`), changed in the dialog: **Add key**, then press
the key or combination; × removes one; "Reset" and "Reset to defaults"
go back. A shortcut is tied to the physical key, so it stays in the same
place on every keyboard layout. It is shown with the label your layout
gives that key in Chromium; other browsers show the US label. The
defaults (Mod is Cmd on a Mac, Ctrl elsewhere):

| Action | Default keys |
| --- | --- |
| ON | `Esc`, Alt+O |
| α | `Tab` (twice for alpha lock on the 48SX, 48GX and 49G, where a third press unlocks; the 38G, 39G and 40G cancel on the second press) |
| left shift | Alt+L; the only shift on the 38G, 39G and 40G |
| right shift | Alt+R |
| search | Mod+K |
| keyboard shortcuts | Alt+K |
| keys to the memory view and back | Alt+M |
| show or hide the memory view | Alt+Shift+M |
| fullscreen | Alt+Enter |
| next speed | Alt+S |
| darker, lighter display | Alt+↑, Alt+↓ |
| copy screen | Alt+Shift+C |
| save screen | Alt+Shift+S |
| search rows 1-9 | see Search (a modifier, chosen in the dialog) |

No default is a dead key on the US, UK, German, Swiss German or French
layouts. No default without a modifier types a character the calculator
uses on those layouts or on Dvorak. (`[` and `]`, the old shifts, are `+`
on German and `/`, `=` on Dvorak.) A key that is dead on one of these
layouts says so in the dialog. The dialog also warns
when a key is another action's (the first in the list wins), the
browser's or the system's (Cmd/Ctrl+digit for tabs, Alt+digit on Linux,
Shift+Esc in Firefox, Esc in fullscreen, Cmd+Q/W), one of the fixed
calculator keys, or one that types a character (with the layout's map,
one that types a character the calculator maps). While a row records,
Esc cancels; "Use Esc" records Esc. A binding works while the calculator
has the keys; the app's actions also from a search field when they have
Ctrl or Cmd, or Alt except on a Mac (where Option types letters), and
from inside an open dialog only the palette's and the dialog's own.

A typed letter is expanded into key presses when its turn in the key queue
comes: the alpha key unless the alpha annunciator is already on, the shift
for a lowercase letter (after alpha on the 48SX, 48GX and 49G, before it
on the 38G, 39G and 40G), then the letter's key. Right after a letter
the page pressed alpha for, alpha is known to be off again (one-shot),
so a run of letters
needs no waiting; otherwise the page waits for the ROM to go idle before it
reads the annunciator, which the 48SX ROM blinks while redrawing.

### Paste

Paste (Ctrl+V or Cmd+V) while no text field or dialog has the focus
types the clipboard into the calculator's command line (48SX, 48GX,
49G), by key presses, at full speed; `\r\n` becomes the calculator's
newline. While more than a few characters are typed the screen keeps its
last frame, dimmed, and the status line says "typing…". Text with a
character the model cannot type is refused before any key is pressed,
with the reason in the status line. The desktop app runs the same code;
whether its webview delivers the paste with no text field focused is not
tested yet (Chrome does).

## Search (the command palette)

**Cmd+K** (Ctrl+K elsewhere than a Mac; a binding, see Keyboard) or
**Search** (the magnifier, over the calculator or in the phone's bar)
opens the command palette, called Search in the app: one input over the calculator,
which stays visible behind a dimmed backdrop. It is the command reference,
the way to send commands and text to the calculator and the entry to the
app's actions at once. While it is open the keys are its own; Escape
closes it and gives them back to the calculator.

Typing suggests, ranked: the running model's commands (an exact name
first, then names the query begins, then names containing it, then
descriptions and example text), your variables of the current directory
and its parents (read once when the palette opens, nearest directory
first), the ROM's menus (`PL` on a 48SX, which has no PLOT command, offers
its PLOT menu), the app's actions (Edit, Switch calculator, Run/Pause,
Reset, Save and Load state, the speeds, the memory view's tabs,
fullscreen, the view, the panel, About). An action that cannot run now
(Edit with nothing to edit) is listed greyed, its reason as its
description; Enter on it says why. Before anything is typed the
list holds the actions, without the screen images' other-look twins
(a search finds them); on touch their descriptions name no keys. While a
calculator runs, "Switch calculator" (the home page) comes after Pause,
Reset and Save state; without one, it comes first. The lookup rules are `saturnus ref`'s: case does not
matter, the calculator's ASCII codes (`\->LIST`, `\.S`) and friendly
spellings (`->LIST`, `SIGMA+`) find the name, and a spelling several
commands share lists them all (`INT` on the 49G: INT, then ∫). Each
command row shows its stack effect and description; the selected row's
full entry is beside the list: stack
effect, description, a "Note:" line where the reference has one (a ROM
bug), the models that have it, the ROM's menu and the
manual's key for it, the examples run in Saturnus (the stack before, the command,
the stack after, as the calculator displays them) with **Try it**, and links into the manuals' pages.

On a phone (below 760 px) the palette is a sheet: the input at the top,
the list under it, and a tapped row opens its entry as a second step
with a way back and buttons for what Enter and Cmd/Ctrl+Enter would do
(Run, Insert; Run; Open in the Reference tab). On a phone the
list shrinks when the on-screen keyboard opens, instead of being covered.

Choosing: arrows and Enter, a click, or the number shortcuts on the first
nine rows: by default Cmd+1–9 in the desktop app on a Mac, Ctrl+1–9 in Mac
browsers (which reserve Cmd+digit for their tabs), Alt+1–9 in browsers
on Windows and Linux (which reserve Ctrl+digit); the modifier can be
changed in the Keyboard shortcuts dialog, and each row shows its
hint. The palette's key inside the open palette closes it. **Enter mimics the calculator's keys**: with no
command line open the command is typed and executed; with one open its
name is inserted at the cursor (with the spaces the calculator would put
around it); Cmd/Ctrl+Enter does the opposite, and the footer says which
is which. A variable inserts its name (Cmd/Ctrl+Enter evaluates it).
Text that is not a single name (`13 4 ^`, `« 1 2 + »`, `30`) is offered
as "send as typed", first, unless it names an action (each word begins
a word of its name, one of three letters or more: "save state", "start
fresh"), which then comes first and the send row after the actions; a bare word that names nothing exactly can
still be sent, as the last row. It is typed into the calculator key by
key (see Paste above for how typing works and when the screen freezes).
When a run leaves the command line open with an error
the palette stays open and shows the calculator's message.

On the 42S, 27S, 17BII, 17B and 19BII (the key-driven models: any model
with a `keys-<model>.json` in the reference data) there is nothing to
type: the rows are its functions, each showing the keys that run it
(`⇧ CONVERT →POL`, `FIN TVM PMT`; `XEQ "SINH"` for one run by name), and
its entry the keys, what it asks for after them (a register, a flag),
the examples run on the emulator as the display showed them before and
after, and the manual's page. Enter presses the keys on the running
calculator through the key queue (`typeKeys`), as clicking them would.
First it cancels a shift or ALPHA the annunciators show pending by
pressing that key again (on every key-driven model, the 38G-40G too:
a shifted EXIT or CANCEL is OFF), and stops with a message if one stays
on. A key-driven model has no menu rows: a menu's name finds its
functions. Then it leaves the menu the display shows, since the top row is then
that menu's keys: on the 42S it presses EXIT until none shows; on the
27S, 17BII, 17B and 19BII it presses ⇧ MAIN once (the 17BII, 17B and
19BII always show a menu, MAIN at the top). Try it does that too (on
the 42S EXIT once more, ending a number being typed), then the
example's keys and the function's. The Solver's functions (`USPV(i%:n)`)
are typed into an equation: their rows show no keys and Enter presses
nothing.

The 38G, 39G and 40G are key-driven too: HOME's edit line is algebraic
(`SIN(45)`) and Search cannot type into it, so a function's keys put it
there from HOME, as a person would: a key (SIN), or MATH (CMDS for a
programming command), the category and the entry by their first letters
or ▼, then ENTER (`MATH P P ▶ ENTER` puts `COMB(` on the edit line).
Enter closes a choose box first (CANCEL, while one shows), presses HOME,
then the keys; the person adds the arguments and presses ENTER. The
entry shows what the keys put on the edit line. Try it also clears the
edit line (CANCEL) and types the example's arguments and ENTER.

Where it cannot do everything it says so under the input: no ROM running
(the shown model's reference can be read, nothing sent), a model
without a reference (only app actions are listed; every model has one
today), and the 49G in algebraic mode, where the RPN text of the examples
and command names does not parse (the action "Switch the HP 49G to RPN
mode" runs `CF(-95)`). The editor does not show that notice: saving
there sets the mode itself.

### Editor mode

The palette grows to a multi-line RPL editor: on **Shift+Enter**, on
Enter while a delimiter (`«`, `{`, `[`, `(`, `'`, `"`) is still open, on
a pasted line break, or when text is pulled in to edit. The editor is a
plain textarea over a highlighted copy of its text (no library):
delimiters, numbers, strings, comments, tags, structure words, the
running model's commands (from the reference) and your variables each
have their colour, and the bracket pair at the cursor is marked. Enter
indents the new line by what is open (`«`, `{`, `IF`, `CASE`, `FOR`,
`DO`, `WHILE`, ...), a closer typed first on a line moves it out, Tab
completes the word at the cursor from the commands and variables (the
strip under the text; ↑/↓ choose while it shows, Escape hides it) or
indents, Shift+Tab outdents, **Format** (Shift+Alt+F) lays the text out
by its structure. `<<`, `>>`, `->` and the translation codes (`\->`,
`\GS`, `\v/`, ...) become `«`, `»`, `→` and the calculator's characters
as they are typed or pasted (not inside strings or comments).
Alt+↑/↓ goes through the text sent before (the last 50, kept in this
browser).

What the editor holds goes back with Cmd/Ctrl+Enter (free text: Run or
Insert by the palette's Enter rule; Cmd/Ctrl+Shift+Enter the other) or
Cmd/Ctrl+S (pulled text):

- **Edit** (the pencil over the calculator and in the phone's bar) is always
  there and does what Cmd/Ctrl+E does (below): its tooltip names what it
  would edit ("Edit the command line (⌘E)", "Edit stack level 1 (⌘E)",
  "Edit PRG in HOME (⌘E)"), and it is off, saying why, when nothing can
  be edited (no calculator, the 38G, 39G, 40G, 42S, 27S, 17BII, 17B, 28S and 19BII, an empty stack
  with no command line, a write or typing running). On the calculator's
  command line (or Search's action "Edit the command line") it
  pulls the line and its cursor; **Send back** replaces it (`replace`),
  and the calculator is in the same edit with the new text, also inside
  EDIT and VISIT, which ▲ then VIEW opens on a stack level.
- **Edit** in the memory view, a variable's or a stack level's first
  button, pulls its text (a program laid out by its structure);
  **Save** has the calculator compile it and store it there (about a
  quarter of a second). The header
  marks unsaved changes; closing with them asks once. A save that went
  through closes the editor (Save, Send back and Cmd/Ctrl+S alike): the
  status line says what was saved, and the focus goes back to Edit when
  it was opened by keyboard. A syntax error is the calculator's own
  message under the text, and nothing changed; a refused save (an open
  string, the calculator busy) keeps the editor open with its text. An
  object without a text form (a graphic, a library) has no Edit.
  Cmd/Ctrl+E (rebindable) does the same where the keys are: after a
  click in the memory view or with the keys in it, for the object
  selected there; after a click on the calculator or a key typed to it,
  for its open command line, else stack level 1.

The **Reference** tab of the memory view is the same reference for
reading: one tree of the ROM's menus (roots in the order of the keys that
open them). A built-in `MENU n` no key opens is named after the
category at least half of its commands have in a manual (this model's,
else another's): "MODES (MENU 21)" under MODES on the 48SX (its second
page), "STAT (MENU 96)" among the roots on the 48GX; the others are under
"Other menus", with a line saying what they are. The commands no menu
offers come last, under the folded heading "Other commands", grouped
by the key a manual names or our own group. Then the commands of the
selected menu with their stack effects, and the entry below, with "Try
it". The search ranks as the palette does (names, then descriptions:
INT, then ∫, then INTVX on the 49G). A menu row chosen in the palette
opens the tab at that menu.
The About panel links the full manuals.

## Memory view

The **Memory** button (the panel icon top right of the calculator; in the top bar on a
narrow screen) opens the memory view, with tabs on the calculator's user
memory, read live (48SX, 48GX, 49G; on the other models the button is
not there and an open view closes, saying it works with those three; the
choice to have it open is kept for them). With no calculator running it
says so and links home (**Your calculators**), as the display does:

- **Variables**: the directory tree of HOME on the left, the variables of
  one directory on the right (name, type, size and checksum as the
  calculator's BYTES gives them, newest first), the selected object below:
  a number or a name as text, a string, a list by element, a matrix as a
  grid, a directory as its listing; large objects are cut with a count.
  Browsing here is navigation
  in the page, not `cd` on the calculator: the calculator's own directory
  is marked "current", the view follows it until you browse elsewhere,
  and "Show it" returns. "Find a variable" searches every directory.
- **Stack**: the levels as the calculator has them, level 1 at the bottom,
  the selected level in full below.
- **Flags**: the system flags by topic with their current state and what
  that state means, the flags without a documented meaning and the user
  flags as cells. A click on a flag sets or clears it; **Set only (n)**
  shows only the n flags that are set. A group of flags with named
  settings (coordinate system, angle mode, base, number format) says
  which one it holds ("Now: **Rectangular**"), worked out from its flags.
  The meanings come from `flags.json`; where the manuals do not say what
  a flag means, the panel says so.

What can be done with the thing shown is in its preview's head: one
button for the next step (**Edit** for an object or a stack level,
**Open** for a directory selected in the list, **Make current** for the
directory shown, HOME included) and a **⋯** menu with the rest: Copy
text, Save as file…, Store file here…, New directory here…, Copy to…,
Move to…, Rename…, and Purge… last (which still asks first). Copy to…
and Move to… open a picker of the directories in the preview; a taken
name asks before it is replaced. A directory has the same set
whether it was chosen in the list or the tree; a stack level has Edit
and a ⋯ too, even with Copy text alone in it. A right-click on a row, a
tree node or a stack level (or Shift+F10, or the Menu key) opens the same menu there,
the first step included; F2 renames, Delete asks to purge, Ctrl+C (⌘C)
copies the text. A double-click opens a directory, and opens any other
variable or a stack level in the editor, as Edit does (one without a
text form is only selected). The bar's **New** menu stores a file or creates a
directory in the directory shown; files can also be dropped on a
directory. Without writes (another host, a model without them) only
what reads is offered, and a single action left stands beside the
first instead of in a menu. The forms in the preview (Rename, New
directory, Copy to and Move to) put Cancel first and their action last,
as the default button, as the dialogs do. A change's message says what
was done, not how long it took (the console has that); the first one
that makes IOPAR in HOME says that the calculator made it, as a real one
does for its transfers. The divider between the tree and the list
can be dragged (or moved with the arrow keys) like the memory view's edge; a
double-click resets it, and it is not there on a phone.

A program is shown as its text in indented lines (one structure word per
line, bodies one level in), an algebraic expression and a unit as the
calculator writes them, a list with its commands by name; "Copy text"
copies the calculator's own text, not the indented layout. Every text
shown or copied is the host's (`text` on each object, from the
decompiler in `saturnus-objects` with the ROM's own command names, in
the calculator's display mode); the page formats no number and no object
itself, it only lays the texts out. A graphic (GROB) is shown as its
picture, at a whole scale (up to 4 times) that fits the preview, in the
LCD's colours, with its size in the head ("Graphic · 131×64 · …") and
its nibbles folded below; **Copy image** and **Save as image…** in its
menu give it as a PNG four times its size (less for a large one, so
the image stays within about 16 megapixels), in the look chosen under
Screen images, and on the Stack tab its level shows a thumbnail the
row's height beside "Graphic 131 × 64" (none above a megapixel). A
GROB with no pixels (`#0 #0 BLANK`) is shown by its nibbles. The host decodes the picture (`graphic` on the
object, web/protocol.md); `shared/graphic.js` turns it into pixels, tested by
`web/test/graphic.test.mjs`. Objects that have no text (a library, a
backup; a program or expression holding something the ROM's tables do
not name) show type, size and checksum with a sentence saying so, an
unknown object's nibbles behind a disclosure.

Layout: from 1000 px the memory view is a third column beside the calculator
(400 to 640 px wide by default; the controls panel stays and can be
hidden); a handle on its inner edge, as on the controls panel's,
resizes it (drag, or the arrow keys on the focused handle; a double-click
goes back to the default), within minimums that keep every control
whole (236 px for the panel, 380 px for the memory view, which leaves the
calculator 320 px), and the widths are remembered. Both close with a
chevron towards their edge. Below
that it lies over the calculator with a "‹ Calculator" button to go back;
below 760 px the top bar's Memory button toggles it. The choice and the
tab are remembered, but where the view lies over the calculator the page
opens on the calculator.

Keyboard: typing goes to the calculator unless the focus is inside the
memory view. A mouse click on a row, a tab or a button does not take the focus;
a click into a search field, Tab from there, or **Alt+M** does (a
shortcut; it opens the memory view if needed and moves the keys back when
pressed again). While the keys are in the memory view, an indicator
beside the tabs ("Typing goes here", the full sentence as its tooltip)
with a **Back to the calculator (Esc)** button, and a bar along its edge, say so.
The keys go back to the calculator with that button, Escape (after it
empties a search field), Alt+M again, or a click or tap anywhere on the
calculator, which still presses the key clicked. Inside: arrows in the tabs, the tree (left and right fold),
the list (Enter opens a directory, Backspace goes up) and the stack.

Updates: the host looks at the memory when the calculator has run and
waits for a key again, and tells the page only if it changed (see
`protocol.md`, Pacing); the page then reads once. The view follows the
calculator within about 10 ms of the moment it goes idle, which on the
48SX is 0.6 to 0.9 s after a key is released (the ROM's own time) and
0.2 to 0.35 s on the 49G. While the calculator computes, the view keeps
its last state and says so.

The bindings underneath (`Emulator`, 48SX, 48GX, 49G; the 38G, 39G, 40G
and 42S throw, `memory_refusal()` gives the reason):

- `memory_tree()`: `{path, variables}`, the current directory and HOME's
  tree, each variable `{name, type, size, checksum, address, variables?}`
  (newest first; type, size and checksum as the calculator lists them).
- `stack()`: the typed levels, level 1 first (the shapes in
  `protocol.md`, "Typed objects"): programs, algebraics and units with the
  calculator's own text, commands with their names, read from the loaded
  ROM's command tables on the first call (a few tens of milliseconds on
  the 49G) and in the display mode the flags select.
- `flags()`: `{system, user, set}`, words as 16 hex digits.
- `object_at(address)`: one variable's typed value, the same way.
- `memory_changes()`: a counter (16 hex digits); the host polls it (at
  most every 250 ms, `protocol.md`, Pacing) and the page re-reads only on
  a `memoryChanged` event.

Before the ROM has set up memory (right after power-on, or with no HOME
yet) the calls throw. In the protocol they are the read commands
`memoryTree`, `stack`, `flags` and `objectAt`, with `watchMemory` and the
`memoryChanged` event (`protocol.md`).

## Skins

The calculator is drawn as an SVG skin per model: 48SX, 48GX, 49G, 38G,
39G (the 40G shows the 39G drawing with its own name), 42S, 27S, 17BII
(the 17B shows the 17BII drawing with its own labels, colours and name),
28S and 19BII.
The 42S skin was measured from photographs of the owner's calculator, not
a manual figure, and its LCD is 131×16 with seven annunciators. The 27S,
17BII and 17B share one case measured on two square-on Wikimedia Commons
photographs (a 27S and a 17BII; `skins/pioneer.rs`, wiki: hardware/hp27s
"Case layout"), their labels from each owner's manual and their colours
from published photographs. Their glass is taller than the square-pixel
canvas, so the skin gives it (`glass`) and the page draws the window
there instead of a narrow margin around the pixels; their
annunciator strip shows six of the 42S's seven positions (print as PRT,
the alarm at the 42S's busy position, no G; the mapping is inferred). `annunciators()`
returns the same eleven keys on every model (the 48SX's six, then `updown`,
`battery`, `g`, `rad`, `suspended`), so its shape is stable; a model
lights only its own. Before a ROM is loaded the canvas takes
its size from the shown model's skin (`lcdRows`, `lcdColumns`): the
route's model (`#/calculator/<model>`), else the running one, else the
last one seen. Without a calculator running, an empty state over the LCD
says "No calculator is running" (the route names no model), that the
model's calculator is not running, or that there is no ROM for it (for
the 42S, 27S, 17BII, 17B and 28S, that the ROM must be read out of one's
own calculator; for the 19BII, that there is no download and Saturnus
has no way to get it), with "Your calculators" (the home page), and a
drawn or computer-keyboard key makes it pulse. The page's old view
setting (`saturnus.view`) is removed on load.

- **Data.** Each skin is Rust data in `crates/saturnus-host/src/skins/`
  (one file per model), handed to the page as JSON by `skin(model)` and
  `Emulator.skin()`, with the model's letter map and typing rules. Unit
  tests check that every key of the model's matrix is drawn exactly once,
  that keys do not overlap, that the alpha letters agree with the ROM and
  the wiki, that every model but the Pioneers (42S, 27S, 17BII, 17B) types
  all 26 letters, that the six menu labels the ROM draws sit over the
  six menu keys (on the Pioneers within half a key pitch: their display is
  narrower than their key row), and
  that the case ends shortly below the bottom key row (on the 28S and
  19BII, of each half).
- **Measured.** The 48SX, 49G and 38G were measured from straight-on
  photographs of the owner's own calculators (case, key wells and caps, the
  plates and zones of the case, colours); the 48GX shares the 48SX's
  mould and takes its geometry. The 39G/40G, and the labels of every
  model, come from the keyboard line drawings in HP's manuals, rendered as
  images and measured in pixels. The unit is 1/100 of the menu-key pitch;
  the origin is the case's top-left corner.
- **Wells.** On the 48SX, 48GX and 38G every cap sits in a dark recessed well
  a little larger than the cap (widest around the 48SX's light menu keys);
  the 49G's keys have a black outline. A key's rectangle is its cap; the
  well's margin is part of the cap's data.
- **Display window.** The window is the LCD's active area (131 x 72 pixels
  at square pixels, the annunciator strip included). Every ROM draws the
  six menu labels at a 22-pixel pitch from column 0 (wiki:
  hardware/display "Menu labels"), so the window is 5.95 menu-key pitches
  wide and placed so label *i* is centred over menu key *i*; the bezel
  around it follows.
- **Read off photographs.** Case, key and label colours, toned down from
  the photographs' exposure. Nothing from any figure or photograph is
  reproduced or stored: the page draws rounded rectangles, trapezoids and
  text.
- **Drawn freely.** The relief, one light from the top left (decision
  log, "Skin depth"): gradients defined once in the SVG (a light falling
  on each cap, a rim lit above and shaded below, a light across the case,
  an edge lit on the top left and shaded on the bottom right), a shadow
  under each cap; a pressed key moves down onto its shadow and darkens.
  The case casts a shadow on the page and has a rounded outer edge and,
  where the plastic has one, a grain (`texture`, an `feTurbulence`
  filter blended `overlay`); every other panel is flat, raised (a thin
  lit edge) or sunk (a shaded edge) by its `relief`; the glass is sunk
  into its bezel by an inset shadow on the `.glass` element over the
  canvas. Fonts, the Saturnus logo where the HP logo was, the model name
  as plain text.

Which figure and photo each model comes from, and what is inferred, is in
the comment at the top of its file.

**The 28S, a clamshell.** The 28S opens like a book: the letter keyboard
(with a printed reference card of the object types above it) on the left
half, the display and the calculator keys on the right half, a hinge
between them. Its skin (`skins/hp28s.rs`, measured on two square-on
Wikimedia Commons photographs of the open calculator; wiki:
hardware/hp28s "Case layout") is one drawing of both halves side by side
with a `fold`: where each half lies, the hinge's barrel, and the part of
each half shown when stacked. The page (`web/fold.js`) shows it as on the
desk, side by side, on a stage wider than tall; on a taller one (a
phone, a portrait window) it stacks the halves: the display half on top
(without the dark spine beside its keys), the barrel across, the letter
half's keyboard below (its reference card left off), filling the width
so the keys are as large as the 42S's, and the stage scrolls down to the
letters. Each half is a group of its own in every layer of the SVG,
moved as a whole by a transform; the case is drawn per half. Edge to
edge (fullscreen) the arrangement follows the screen's shape; on a
finger's screen (the crop) the case and the barrel are dropped and both
faces kept, whole, so stacked on a phone held upright the keys are
smaller than in the scrolling window (turn the phone for side by side);
with a mouse the whole clamshell is kept. Its display is
137×32 (the canvas takes `lcdColumns` from the skin), its menu labels
23 pixels apart (`softkey_label_centre` per model), and its seven
annunciators are its own: a suspended program (○), the shift's bent
arrow, α, busy, battery, RAD (2π), the printer (PRT). The cursor menu
printed over the menu keys (INS DEL ▲ ▼ ◀ ▶) and ATTN under ON are white
on the light plate on the calculator; the skin prints them dark so they
keep 4.5:1.

**The 19BII**, the financial clamshell, is drawn on the 28S's model
(`skins/hp19bii.rs`, the same `fold` and arrangements): measured on a
square-on Wikimedia Commons photograph of the open calculator (striegel,
CC BY 2.0), its colours checked on a second (Pittigrilli after J. C.
Barros, CC BY 2.0), its labels from the Owner's Manual's Figure 1-2. The
letter half carries a reference card (our own wording: the MAIN menus,
clearing, contrast, language and digits) above the letter keys, each
with the character the shift types printed above it in orange; the
display half the 137×32 display, the cream menu keys, digits and
operators, the grey function keys and the orange shift. Letters from the
computer keyboard go straight to the letter keys, lowercase as capitals
(the 19BII has neither an alpha nor a lowercase key), `?`, `$`, `:`, `#`
and Insert to theirs. Its six annunciators: the shift, α, the
appointment alarm ((•)), battery, RAD (2π) and the printer (PRT).

The skin scales to fill the stage's height (or width); it then shrinks by
up to 8% so that each LCD pixel is a whole number of device pixels and the
display stays crisp (below two device pixels per LCD pixel it is not
snapped). The canvas renders at the device pixel ratio.

The skin keeps the calculator's colours (case, keys, LCD) in dark mode;
only the page around it follows the colour scheme.

## Timing and idle behaviour

While the calculator computes, each animation frame runs the wall time
since the previous frame (times the speed; capped at 100 ms, so a hidden
tab does not catch up) in 10 ms slices. When the CPU sleeps in SHUTDN with
no key queued, the page stops animating: `Emulator.idle_ms()` says how long
the ROM sleeps until its next timer event, and the page sets one timer for
that moment instead of running frames. Nothing is drawn or written to the
DOM meanwhile, so an idle calculator costs no CPU. A key press or the timer
wakes it: the page first runs the emulated time that passed (cheap while
the CPU sleeps; it stops early if the ROM wakes), so the calculator's clock
keeps time, then animates again. If the ROM is still asleep after a timer
event (the 48SX wakes for nothing every half second), the page sleeps on
without a frame. No counters are updated per frame; the status line changes
only on events.

Keys: every press is held for at least 60 ms of emulated time. A queued
press starts 30 ms after the previous release and once the ROM has gone
idle again (the 48SX ROM drops a key pressed while it is still handling the
last one, and stays awake up to about 750 ms after some keys); while
the ROM stays busy, as in a running program, a queued press waits at
most a time per model: 850 ms on the 48SX, 600 on the 48GX, 550 on the
49G, 1100 on the 38G, 300 on the 39G, 40G, 42S, 27S, 17BII, 17B, 28S and 19BII. A key you keep holding (ON for a chord)
does not block the next press.

All of this runs in the worker, not on the page's thread, in the
protocol's state machine (`crates/saturnus-host/src/protocol/`, through
the wasm bindings), which `hub.js` feeds with messages and one timer per
machine:
"animation frame" above is a pass on a ~60 Hz timer, which stops while the
page is hidden as an animation frame would (the page sends `visibility`);
the wake timer keeps running. The page draws a `frame` event on its next
animation frame. The desktop app runs the same state machine on its
machine thread (`crates/saturnus-drive/src/runner.rs`), with passes every
millisecond (`protocol.md`, "Pacing").

`window.saturnus` exposes the backend and the store, `screenText()` (the
LCD as `#` and `.` lines), `loop` (`frame`, `sleep` or `stopped`), the
speed setting, `stats()` (the host's cycles, emulated ms, busy wall time,
passes and wakes, and the emulated time it owes to the wall clock) and
`skinKey(name)` for debugging and automated checks.

## Tour

"Show me around" (an action in Search, a button in About) is a short
tour of the page: one element at a time is ringed, with a bubble of one
or two sentences beside it (a sheet at the bottom on a phone), Back,
Next, "Skip tour" and a count ("3 of 7"). Esc ends it, and the focus goes
back where it was. Three chapters, each also a Search action of its own
("Tour: The calculator", found by a search): Getting started (no ROM
needed: the panel, Switch calculator, Files, Search, the keyboard
shortcuts), The calculator (keys, paste, shift-click, Edit, screen
images, fullscreen), The memory view (offered while a 48SX, 48GX or 49G
runs). The last step of a chapter offers the next. On a first visit a
quiet line on the stage offers the tour; × dismisses it, and the answer
is kept.

The tour shows and never changes the calculator: it opens the panel and
the memory view's tabs for a step (app.js `tourHooks`) and
puts them back as they were when it ends; nothing is typed, stored or
purged. The steps are data in `tour.js` (`{id, anchor, title, text,
setup, when}`): an anchor selector, the words (`{key:palette}` becomes
the binding's label), what to open, and the conditions (host, pointer,
phone, Mac). A step whose anchor is missing, hidden or covered is
skipped and leaves the count. `web/test/tour.test.mjs` tests the steps
and the run; `web/test/tour-page.test.mjs` the page, and that every
step's anchor is seen in light and dark, at 1280 and 390 px, in the
browser and the app, so a change that breaks a step fails.

## About

"About Saturnus and its sources" in the panel opens `<sat-about>`: the
project statement (clean room, MIT, AI notice, no ROMs, not affiliated
with HP) and every source the emulator was built from, read from
`about.json`. That file is generated from the hardware wiki's source pages
(calculator-knowledgebase, https://github.com/ractive/calculator-knowledgebase,
a separate repository checked out at `~/devel/calculator-knowledgebase`) by
`scripts/about-json.py` (or `just about`), which reads their frontmatter
through `hyalo`: title, authors, year, URL or archive location, and the
wiki pages that cite each source. The dialog folds that list
(Literature) and shows the ROM text as short paragraphs. Rerun the
script after the wiki gains a source; the JSON is committed.

## AI access ("Connect your AI app")

The calculators in a tab can be used by the user's AI app (Claude,
ChatGPT, Claude Code, Cursor, …) through a [tab-mcp](https://github.com/ractive/tab-mcp)
relay (iteration 55): the tab connects to the relay and gets an MCP
address, which the user adds to the AI app; the AI app calls the tools
through the relay while the tab is open. Nothing is installed.

- **Where**: Search's action "Connect your AI app…" and the link of that
  name in Calculator's panel open its dialog (`ai-dialog.js`), in the
  order of the work: the state under the title (a dot in the state's
  colour: the accent on, `--warn` lost, `--error`), then while AI access
  is on step 1, the address with Copy and the links and commands for the
  common AI apps (`shared/mcp-install.js`; Copy for Codex also turns on
  Codex's feature `mcp_2026_07_28`, for all its MCP servers, without
  which Codex 0.163 signs in to the relay but lists no tools), and step
  2, the pairing code once the relay sends one (tab-mcp's OAuth pairing:
  the user types it on the relay's sign-in page) in a box like a display
  (`--display`, one width whether a code is there or not, so nothing
  moves when it changes; one click selects it) with Copy code; the
  connected apps as card rows, each with Disconnect (the client's
  `revoke()`, a promise since tab-mcp 0.16: a refusal or no answer is
  said in the status line), and under each a closed "Always allow"
  with one switch per tool that asks (store_variable, purge_variable;
  the client's `allowedTools(mcp)`, vendored as `allowed.min.js`, with
  `alwaysAllow: true`, so the question also offers Always allow) and
  "Always allow everything" (every tool, also later ones;
  the tool switches then show on and disabled). They are real switches
  (`role="switch"`, named with the app), updated in place so the focus
  stays; the client keeps them until the app is disconnected. The
  desktop app has no relay grants and keeps its own "Allow until reload"
  (`ai-local.js`); the notes; **Keep AI access on** (connect again when the app opens, kept as
  `saturnus.aiKeepOn`); Turn off, and Connect or Done, whichever shows,
  as the one primary button. Disconnect all apps (every app loses
  access) is a link under the address. While the connection is lost
  (the client reconnects by itself) the steps stay, dimmed, with the
  last address to read from and every Copy and link off; they go when
  AI access is off. While AI access is on and no app is connected, Done
  and the backdrop do not close it, since closing ends the pairing code;
  a line says so, with Close anyway (Esc closes too). When another tab
  takes the address (tab-mcp's `replaced`, after the `statechange` to `disconnected`, with
  `sibling`): a tab of this page in this browser gets the line "Opened in
  another tab", anything else (a tab elsewhere, a program with the
  address's secret) the warning that another tab or program took over
  this page, framed, with Disconnect all apps, which takes the page back and
  disconnects its apps first (the client's `disconnectAll()`, `newAddress()` before 0.19); taken
  over again meanwhile, the line says to try again. No Connect then: a
  connect with the same secret, which the other holds too, could only
  be taken over again. Turn off leaves the warning: turning access off
  undoes no takeover. The library's own
  wording. Not in the desktop app (its own dialog, `openLocalDialog`, has
  the same look).
- **The sidebar entry** (`app.js` `watchAi`, `ai-log.js` `aiView`,
  iteration 56) says the state: "Connect your AI app…" (off; why it went
  off below it), "AI access: connecting…", "AI access on · no app yet"
  (Show), "Claude is connected" or "2 AI apps are connected" with a dot in
  the accent (Calls · Disconnect), "AI access lost · reconnecting…" with a
  dot in `--warn` (Calls · Turn off). Disconnect turns AI access off in
  this tab; the apps stay paired. A visually hidden `aria-live` line
  (`#ai-live`) reads the state out.
- **Reconnecting** is the client library's (tab-mcp 0.4 on, its
  `reconnect` option left on): a session that ended with `network`,
  `heartbeat` or `shutdown` is connected again after 5, 10, 20, 40 s,
  then every 60 s, at once when the tab comes back to the front or the
  browser goes online, with or without Keep AI access on, until it is
  back, the user turns it off, or an attempt is refused (the relay
  refused the address or its limits). Not after `replaced` (another tab
  took over), `expired` or `idle`. `ai.js` only shows it: `lost` on
  `AiAccess` is the client's state `reconnecting` (tab-mcp 0.16); each
  `statechange` to it (one per attempt the client schedules) gives the
  log's "Next try in n s" ("Try n failed. Next try in n s" after the
  first) and the error (why it was lost). The client says nothing when
  an attempt starts. A refused attempt stops it: the client's `error`
  (with the state already `disconnected`), then the `statechange` to
  `disconnected`; one that Connect made or joined also rejects that
  connect. Either way the dialog shows the relay's words. Connect while
  lost makes the next attempt at once, or joins the one running.
- **The AI's calls** (`ai-log.js`): `AiLog`, made with `AiAccess`, keeps
  the last 200 tool calls (the client's `toolcall` and `toolcallend`:
  app, tool title, arguments, outcome, result, duration) and the
  connection's events (connected, lost, each wait of the reconnecting, apps paired and
  gone, turned off) in memory only; never the address, a token or a
  pairing code. `AiLogView` is the drawer `#ai-log` (the packets' look,
  green on black; beside the calculator in the stage's right part when
  the stage is 820 px or wider, the stage padded so the calculator fits in
  the rest, else a sheet along the bottom: `besideBox`), opened from Calls in the sidebar and "Show the AI's
  calls" in Search; open or closed kept as `saturnus.aiLog`. A pending
  call says "waiting for you" while tab-mcp's confirmation
  (`dialog.tab-mcp-confirm`) asks about it, else "running"; long values
  and results are folded behind "n more lines". Copy log copies it all
  as text.
- **Relay** (`ai-relay.js`): the hosted one (`HOSTED_RELAY`,
  `https://tab-mcp.ractive.ch` since 2026-10-20, run from the ractive.ch
  repository; `connect-src` in `site.htaccess` admits it; privacy notice
  at <https://ractive.ch/tab-mcp/>, linked from the dialog), or on a page served from localhost a
  development relay named in localStorage: `localStorage.setItem("saturnus.aiRelay",
  "http://127.0.0.1:8787")` with `TAB_MCP_PUBLIC_URL=http://127.0.0.1:8787
  TAB_MCP_PORT=8787 TAB_MCP_ALLOWED_ORIGINS=http://127.0.0.1:4860
  TAB_MCP_STORE=memory NODE_ENV=development bun packages/tab-mcp/src/main.ts`
  in the tab-mcp checkout (or its Docker image). Without a relay nothing
  of it loads.
- **The client** is tab-mcp's browser library (0.16.2), vendored in
  `vendor/tab-mcp-client/` (its self-contained build, with
  `vendor.json`: source, version, SHA-256s) by `just vendor-tab-mcp`
  (`scripts/vendor-tab-mcp-client.sh`: the npm package, its version and
  integrity pinned in the justfile, and `CONFIRM_MODULE` in `ai-local.js`
  pointed at the confirmation chunk; `just vendor-tab-mcp-version X.Y.Z`
  pins another version with the registry's integrity and takes it;
  `just vendor-tab-mcp-local` for a local tab-mcp build) and loaded with
  `import()`
  only when AI access is used; the service worker precaches it with the
  page. The address secret is kept per relay (`saturnus.aiSecret:<relay
  origin>`, the client's `storageKey`, so 0.5's own per-page key is
  not used).
- **Tools** (`ai-tools.js`, WebMCP's `registerTool` shape; the server's
  instructions carry how to use them): `list_calculators`, `list_keys`,
  `read_display` (a PNG and/or text), `press_keys`, `lookup_command`
  (`commands.json`) on every model; `read_guide` with or without a
  calculator (the plugin's skill as topics `skill`, `rpl`, `models`,
  `workflows`: `guide.json`, generated from
  `plugins/saturnus/skills/saturnus/` by `scripts/guide-json.py`, `just
  guide`, committed and checked in CI like `commands.json`, so the site,
  the service worker's precache and the desktop app's page ship it as a
  page file); `run_rpl` on the 48SX, 48GX, 49G and
  28S (the 28S through its keys, as Search types); `read_stack`,
  `list_variables`, `read_variable`, `store_variable` and
  `purge_variable` on the 48SX, 48GX and 49G (the protocol's `stack`,
  `memoryTree`, `editText`, `storeText`, `purge`); `to_stack` and each
  result's `screen` and `next` on the 48SX, 48GX and 49G (the protocol's
  `uiState`: what has the keyboard, read from memory; `run_rpl` refuses
  unless the stack has it); `run_function` on the
  key-driven models (the reference's keys, pressed as Search's Enter does:
  `palette.js` `pressFunction`). A tool works on the calculator Calculator
  shows, or another running one by its id (a kept calculator Files runs,
  through a hub connection of its own, `join {who: "ai"}`). One call at a
  time per calculator; a call cancelled (its `signal`) after it queued
  keys sends `releaseAll`, so the keys not played yet do not mix with the
  next call's. `store_variable` and `purge_variable` ask in the
  page first (tab-mcp's confirmation, "Allow once" off for its first 750 ms);
  key presses and runs do not (decision log, 2026-10-19).
- **Pacing**: while an AI app is connected (the relay's session alone
  is not enough: `keepsRunning` in `ai.js`), Calculator sends no
  `visibility` hidden, so a computation goes on in a background tab
  (owner's option 1); the AI app's own hub connections never say hidden.
  Measured in Chrome 155 (iteration 55): a hidden tab with a session is
  not frozen, also with Energy Saver on; `press_keys` takes about 3 s
  there, as Chrome runs a background page's timers once a second.
- **Before the first click** the client is loaded as soon as the entry
  shows, so the click's user activation still holds when `connect()`
  runs; a connect refused for lack of one says "Press Connect to turn on
  AI access."
- **WebMCP** (iteration 78, tab-mcp's mirror; iteration 71 had its own
  `ai-webmcp.js`): where the browser has WebMCP (the getter
  `Document.prototype.modelContext`, which the client library reads;
  Chrome 149 and Edge 150 origin trials, the tokens in `index.html`), the
  `TabMcp` is made at page start (`AiAccess.start`), with or without a
  relay, or when the tab-mcp extension gives the page WebMCP after load
  and says so with `tab-mcp-webmcp` (`main.js` makes AI access then, or
  `webMcpArrived` loads the client of a relay page not yet connected;
  Calculator takes it through `setAi`); the library's mirror (on by default since client 0.23.0)
  offers the browser every tool of its
  registry and takes part in the handshake with the tab-mcp browser
  extension. One list for the relay and WebMCP, following the running
  calculators (`toolsFor`, `syncTools`): `list_calculators`,
  `lookup_command`, `read_guide`, and the family tools of the model
  Calculator shows (`shown`, from `main.js` `onModel`) and of the hub's
  other engines (the hub's `engines` event to the lobby connection,
  `hub.js` `announceEngines`; `list_calculators` asks as well). A tool
  goes by aborting its registration's signal and comes back registered
  anew; a call that runs keeps it. No question in the page for a WebMCP
  call (no `onConfirm`): the browser, its agent or the extension asks;
  `store_variable` and `purge_variable` keep `consequentialHint`. A
  WebMCP caller (`client.kind` "webmcp" in `execute`'s context) gets its
  own form of a result (`forCallers`, `webMcpForm`): the fields, the
  display as text unless the call asks for an image (`textByDefault`;
  then the `image` data URL), a failure as `{error}` (the library's),
  and `list_calculators`' `instructions` (`WEBMCP_INSTRUCTIONS`: WebMCP
  has no server instructions, and the extension cuts a description at
  1000 characters). The log names the caller "Your browser's AI", or the
  AI app the extension vouched for (`client.via`), never asking; the
  sidebar offers "The AI's calls" once one came (`webmcpCalled`). Without a relay
  (127.0.0.1) `available` is false and the sidebar's entry stays hidden.
  Tests: `test/ai.test.mjs` (the list following the calculators, on a
  fake client), `test/ai-mirror.test.mjs` (the vendored client on a fake
  WebMCP), `test/ai-mirror-page.test.mjs` (the page with a fake getter;
  the 48GX with `SATURNUS_ROM_DIR`). Facts: `kb/research/webmcp.md`.
- Tests: `test/ai.test.mjs` (the session on a fake hub: one attach per
  calculator, every connection closed again, when the calculators keep
  running; the reconnecting on a fake client that models the library's
  `reconnecting`, with fake timers), `test/ai-log.test.mjs` (the
  log's entries, its text, the sidebar's states), `test/ai-log-page.test.mjs`
  (the sidebar and the drawer in the page, states and events played in), `test/vendor.test.mjs` (the vendored files against
  `vendor.json`: each SHA-256, no file more or less, the entry's chunks),
  `test/ai-tools.test.mjs` (the tools on fake calculators),
  `test/hub.test.mjs` (`who: "ai"`), `test/ai-page.test.mjs` (a local
  relay, the page connected by a click, the MCP SDK client on a booted
  48GX and 42S, the calls in the drawer, the relay restarted and
  connected again by itself; needs Bun and the tab-mcp checkout, `TAB_MCP_DIR`,
  default `~/devel/tab-mcp`).

## Stored data

What the page stores: the model (localStorage `saturnus.model`), the speed (`saturnus.speed`), whether
the side panel is hidden (`saturnus.panel`), whether the memory view is
open and its tab (`saturnus.layer`, `saturnus.layerTab`), the widths of
the side panel, the memory view and its directory tree
(`saturnus.panelWidth`, `saturnus.layerWidth`, `saturnus.treeWidth`), the changed keyboard shortcuts (`saturnus.keys`,
only the changes), whether the tour was taken or its offer dismissed
(`saturnus.tour`), AI access's "Keep AI access on", development relay
and address secret (`saturnus.aiKeepOn`, `saturnus.aiRelay`,
`saturnus.aiSecret:<relay origin>`), the saved states (IndexedDB
database `saturnus`, store `states`: the user's under the model's name,
the auto-saved one under `auto:<model>`, and `holder:<model>`, which
page runs that calculator now: `web/shared/calc-states.js`) and the ROMs (IndexedDB database
`saturnus-roms`: store `slots` with each model's file name, SHA-256 and
revision and the last model, store `images` with the bytes by SHA-256, so
the 39G and 40G share one copy). Remove ROMs empties both stores but the
settings record, and deletes both saved 49G states (they contain the
49G's 2 MB ROM); the other saved states stay.

## The site

`web/site.sh <out>` assembles <https://ractive.ch/saturnus/>: at the top
the landing page (`web/landing/`: `index.html`, `style.css`, `img/`; no
script, it follows the device's colour scheme), `favicon.svg`, the
`.htaccess` (it applies below too; no redirects); under `app/` the app: `index.html` and every page
file, `tx/`, `shared/`, the wasm package, the manifest, the icons,
`saturnus.mcpb` (the Claude Desktop extension, built from `web/mcpb/` by
`web/mcpb/build.mjs`, iteration 59) and
`sw.js` with a BUILD hash over `app/` alone, so a landing-page change
leaves the app's build and caches untouched. `web/site.sh --list` lists the app's page
files, which the desktop app embeds (with the wasm package and the
extension). `web/test/site.test.mjs` checks the
layout.

**The docs** (iteration 57). `web/docs/build.mjs`, run by `site.sh`
after the app (with Node, no dependencies), renders the Markdown pages
of `web/docs/pages/` (frontmatter: `title`, `description`, `section`,
`model` on a model page, `page_title` for a `<title>` in the words
people search, `status: placeholder` until written) into
`docs/<page>/index.html` with the Markdown beside it as
`docs/<page>.md` (the index: `docs/index.html`, `docs/index.md`), and
writes `llms.txt` (<https://llmstxt.org>) and `sitemap.xml` at the
top. The sitemap gives each address the date of the last commit
touching its sources as `lastmod` (`sitemapSources`: the landing page
`web/landing/`; the app `web/` but the docs, landing page and tests,
plus the crates of the wasm package; a docs page its own `.md`, not the
shared docs code, which changes every page's markup at once and not
what a page says; the command reference also `commands.json` and
`web/docs/commands/`); without git history it leaves `lastmod` out.
After a deploy, `scripts/indexnow.mjs` sends the addresses that are new
or have a new `lastmod` to IndexNow (`web/test/indexnow.test.mjs`). The renderer is
`web/docs/markdown.mjs`, a small one for the subset the pages use;
HTML in a page is escaped. A page links another by its `.md`; its HTML
gets the page's address. The pages load the app's `shared/tokens.css`,
`style.css` and `shared/theme-boot.js` from `app/` and add
`docs/docs.css`; a model page takes its model's colours (`data-logo`).
The command reference, `docs/commands/`, is one page: its script
(`web/docs/commands/page.js`) imports the app's `palette.js`
(`ReferenceLoader`), `reference.js` (`search`) and
`components/entry-view.js` from `app/` and reads `app/commands.json`;
the entry is read-only (no Run, Type or Try it), the address names the
model and command (`#48gx/hms-`, `web/docs/commands/slug.js`). The
build also writes every model's commands as one Markdown file
(`docs/commands/<model>.md`) for `llms.txt`, and fails on a broken
link or a link into the wiki from a page whose frontmatter does not
say `wiki_link: true` (normally no page links it; the developer page
does on purpose). Tests: `docs.test.mjs`,
`docs-page.test.mjs`.

The calculator images in `web/landing/img/` are screenshots of the app
with each model's ROM running, made by `web/landing/shots.mjs`
(see its header for the WebP step); `img/og.png` is the Open Graph image,
made by `web/landing/og-shot.mjs`.

**Names on the origin.** Every IndexedDB database, localStorage key,
OPFS directory and cache prefix of the app is in
`web/shared/storage-names.js`, with the values the two pages had before
they became one app, so kept ROMs, states, settings and
folders are found again: the states `saturnus`, the ROMs
`saturnus-roms`, Files' picked folders `saturnus-transfer` (store
`folders`), its files in this browser in the OPFS directory
`saturnus-transfer-files`, and the `saturnus.*` keys (Files' under
`saturnus.transfer.`). `web/test/storage-names.test.mjs` pins the values
and checks that the code uses only these.

## Files (formerly Saturnus tx)

`web/tx/` is Files, the app's view at `#/files` (`kb/docs/saturnus-tx.md`;
`mountFiles(root, {shown})` in `tx/app.js`, its markup `#files-view` in
`index.html`, its styles under `:where(#files-view)`): files between HP 48S/SX, 48G/GX and 49G
calculators in server mode (the Kermit server, or XSERV on the 49G; on a
serial cable through Web Serial in Chrome, Edge and Firefox on a
computer, or emulated in the page),
HP 100LX/200LX palmtops (their Filer in server mode) and folders
on the computer. Two panes, each showing a place: the left one a
calculator, the right one a folder or a second calculator, each with
its directory tree (`<device-tree>`), the list of the shown directory
(`<device-list>`: a calculator's name, type, size and checksum, a
folder's name, type, size and modified date; sorted by a column; Ctrl or
Cmd and Shift with a click select more; a "⋯" and a context menu a row)
and a preview under the list. Below 760 px one pane shows at a time,
with a switch above them.

- **Build**: `web/build.sh` (`just web`) builds the one wasm package,
  `crates/saturnus-web` (its `tx` module the page's bindings, the rest
  the emulated calculator's), into `web/pkg/` (gitignored).
  Served from `web/` with the rest of the app: <http://127.0.0.1:4860/#/files>.
- **The layers**: `links.js` holds the bytes' way (`WebSerialLink`;
  `EmulatorLink` over the Saturnus Worker's `serialOpen`, `serialWrite`,
  `serial` event and `serialClose`, `protocol.md`, "The serial port";
  `FakeLink` playing a recorded trace, `RecordingLink` writing one,
  `trace.js` the format); `protocol.js` is the page's side of the
  protocol Worker (`protocol-worker.js` running `driver.js` over the
  wasm `TxDevice`), which runs saturnus-tx's device away from the page's
  throttled timers while the page relays the link's bytes;
  `kermit-device.js` is the calculator: list, get, put, mkdir, rename,
  purge, a directory's tree got and put, memory, backup, restore, the
  graphics screen, one request at a time, listings kept until a change;
  `palmtop.js` is the HP 100LX/200LX palmtop (`PalmtopFolder`, the same
  protocol Worker started with `kind: "palmtop"` over the wasm
  `TxPalmtop`): a folder's shape for the pane and the copies (the drives
  at the top, 8.3 names checked before anything is sent, case ignored as
  DOS ignores it) with a device's life (connect at 19200 or a fixed
  speed, busy and progress, Stop at the next reply, not answering,
  disconnect), in either pane; its place is `{kind: "folder", palmtop:
  true, folder, device}` (one object);
  `folder.js` is the folder (a picked one, or the files in this browser:
  OPFS or memory); `emulator.js` and `emulator-worker.js` are the private
  emulated calculator (Saturnus's core booted from a ROM file chosen in
  Files, keeping nothing; Max while it transfers, SERVER typed unless one I
  packet finds the server running), which tests the same path as a cable;
  `shared/hub-device.js` is Calculator's own calculator of a kept ROM
  (`HubDevice` over `shared/calc-hub.js`'s `HubClient`; see "Shared
  calculators"); `kept-roms.js` reads the
  kept ROMs (read only); `queue.js` the queue (one job per
  place at a time, in the order asked, the waiting ones cancellable);
  `transfers.js` the copies between places (planned, asked, then queued
  a job per item); `actions.js` what a row's menu, the pane's "⋯" and
  the keys offer (pure); `flows.js` the words and decisions (pure);
  `preview.js` the preview through `shared/objects.js` and
  `shared/graphic.js`; `pane.js` one pane (its place, tree, list,
  preview, actions, drops); `app.js` the composition root, the queue's
  list and the dialogs (connect with the fixed speed, emulated
  calculator, a name, the backup).
- **Shared calculators**: an emulated 48SX,
  48GX or 49G started from a ROM Calculator keeps is Calculator's own
  live calculator of that model, shown by both views at once. The
  document runs one hub Worker (`worker.js`, started by the first view
  that needs it, `shared/calc-hub.js` `hubWorker`); each view gets a
  MessagePort of its own to it (`hubPort`: a MessageChannel whose other
  end is transferred in; the worker calls `hub.connect(port)`), joins
  (`join {who}`: "emulator", "tx" or "home") and talks the protocol to
  `hub.js`. The connections live for the document; Files leaves only
  when it disconnects. A second tab runs a hub of its own: one live
  calculator per tab, and the model's auto-save lock (a Web Lock) lets
  only one of them keep a model's state (the other says so). One engine per model, running while
  a view shows it, saved by the auto-save and when its last view leaves;
  each page's own engine (no ROM, or a ROM given once with `boot`)
  besides. Frames, status and keys go to every page of a machine (a page
  that comes later gets the last ones), replies to the asker,
  `memoryChanged` to the views that watch, `peers` (whether Files is on
  it) to Calculator, which shows "Connected to Files · Show" under the
  status line (Show is Files' route on it; no Disconnect: Files
  disconnects in Files). Files works the calculator
  as a `HubDevice` (`shared/hub-device.js`): the memory
  commands (`memoryTree` once per `memoryChanged`, `fetchFile`,
  `storeFile`, `rename`, `purge`, `createDir`, `backup`), hidden
  transactions inside the engine between Calculator's keys and
  writes; nothing typed on it, no serial line held, a variable typed in
  Calculator listed in Files at once, a refusal (a command line open
  there, typing, flag -33) said at once in Files' words. The serial port
  of a shared calculator is refused to every page ("This calculator is
  shared with another view, …"); a view alone on its engine opens it.
  No restore, graphics screen or fast transfer on it (owner,
  2026-10-14): Calculator's Load state and Save screen take the
  place of the first two; the backup checks the room itself (there is no free
  figure). The speed is Calculator's (Files' with no Calculator on
  it); a machine stops computing when every view that shows it is
  hidden (a hidden view is not a hidden page: the calculator runs on). A
  state saved by a newer build is not booted: "Reload this
  page to use it." A ROM file chosen in the dialog starts a private
  calculator that keeps nothing. Tests: `hub.test.mjs` (the bookkeeping,
  fake engines), `hub-device.test.mjs` (HubDevice on a fake hub),
  `tx-shared.test.mjs` (both views on the 48GX: nothing typed, a
  variable typed in Calculator listed in Files without a refresh, copies
  both ways, ATTN and an open command line refused in words, the chip,
  the serial refusal, a `.hp` dropped on the drawn calculator, the views
  switched back and forth while Files copies and the calculator runs).
  In the desktop app the shared calculator is the app's
  one native calculator, through `native-hub.js` instead of the hub: its
  kept ROMs are the app's ROM library's (`kept-roms.js`, `emulator_roms`),
  a model other than the one running gets a private calculator.
- **Places**: "Change" in a pane's head, with the empty card's labels
  ("Add a calculator…", "Add an emulated calculator…", "Open a
  folder…", "Use files in this browser"), shows a calculator on a
  cable, an emulated one, a folder on this computer (Chrome and Edge:
  `showDirectoryPicker` with read and write asked at once, the handle
  kept for the next visit, when "Allow" asks again before anything is
  listed) or "Files in this browser" (OPFS, or memory; the right pane's
  default where no folder can be picked; its status line and the first
  copy into it say they are not on the disk and how to download one;
  the ⓘ beside its name opens `browserFilesHelp` in the hint bar: where
  they are, how they come and go, why no folder).
- **Seeing what happens**: a calculator preview being
  read says what, from where and how far in the preview itself
  ("Reading P from the 48SX… 412 of 1,106 bytes", a bar, on a cable at
  2 s or more how long; `preview.js`'s `readingText`), drawn at most once
  per animation frame; the row being read, and both rows of a copy
  (`transfers.js`'s `mark`), get a thin bar under the name
  (`<device-list>`'s `setBusy`). "Show the packets" in the page's header
  (hidden while there is nothing to show: only Calculator's
  calculators in the panes, none connecting, nothing served, no packet
  logged; `renderPacketsButton`) opens the cable console: every link a
  pane or the serving screen opens is wrapped by `cable.js`'s `TappedLink` (after the tests'
  `wrapLink`), whose `CableDecoder` turns the bytes into one line per
  Kermit packet or XModem block (type, sequence number, length, plain
  words, payload as text and hex; red for what was sent again, refused
  or broken) in `CableLog`, a ring buffer of 3,000 lines;
  `cable-view.js` draws the new lines once per animation frame while the
  panel is open (Pause, Clear, Copy log) and nothing while it is closed.
  The same for Web Serial, the emulated calculator and the desktop app.
  Tests: `tx-cable.test.mjs` (the decoder over the recorded traces, the
  ring buffer, the tap), `tx-page.test.mjs` (the console over the
  recorded session, the preview's progress).
- **Show in Calculator**: a pane that shows Calculator's own calculator
  (a HubDevice) has "Show in Calculator" next to Change: the route
  `#/calculator/<model>` shows Calculator on that calculator, in the same
  document, which Files goes on using.
- **Aplets** (38G, 39G, 40G): "Serve a folder to a 38G, 39G or 40G"
  ("Add a calculator…", then "An HP 38G, 39G or 40G", the cable chosen;
  a kept 38G, 39G or 40G ROM in "Add an emulated calculator…", or such
  a ROM file chosen there, that calculator chosen; the left pane's
  empty state and the Change menu without a serial port) opens
  `serve.js` over the panes (`serve.css`): a folder and a calculator (on
  a cable, or emulated from a kept or chosen 38G, 39G or 40G ROM, its
  display and the keys a transfer needs shown), then the waiting screen
  with what to press on the calculator, the transfers as they happen,
  the wire send of a binary aplet (39G, 40G) and "Stop serving".
  `ServeSession` holds the link and the folder (files read when the
  calculator asks, the folder each time it asks for its list, files
  written when it sends); the server runs in
  `aplet-worker.js` (`aplet-driver.js` over the wasm `TxApletServer`);
  `serve-flows.js` has the words (pure). Tests: `tx-serve.test.mjs`
  (ROM-free, the 38G's recorded session) and `tx-serve-e2e.test.mjs`
  (`just tx-e2e`, the emulated 38G and 39G).
- **Connect**: "Add a calculator…" asks first which kind: "An HP 48 or
  49" goes on, "An HP 38G, 39G or 40G" opens the serve screen. One step
  then lists every model's keys (`flows.js`'s `START_SERVER`, no model
  to pick: `SERVER` on the 48S/SX, right-shift then → on the 48G
  series, `XSERV` on the 49G, or `SERVER` for its Kermit server), then
  the browser's port chooser (a port given before connects in one
  click). "Trouble with the cable?" has "Use a fixed speed" (speed and
  parity, stored; no Settings dialog since iteration 70). The search
  sends XSERV's `M` first at each speed, then finds speed and parity
  unless a fixed speed is set; the model comes from `VERSION` (from XSERV: the 49G, told
  from an HP 48 running XSrvr48, which is refused). Disconnect ends
  server mode (FINISH, or XSERV's `Q`); on a 49G the page says that a
  Kermit server started in algebraic mode leaves the stack packed in
  one list.
- **XSERV** (49G): list, get, put and free memory over XSERV itself;
  changes and directory walks as RPL through its `E`, each checked by a
  listing; a text get or put, PICT, backup and restore on the Kermit
  server started inside XSERV and ended again. The status says
  "Connected to XSERV"; on a 49G's Kermit server on a cable a note under
  the pane's head (`.pane-hint`, `flows.js` `xservHint`) says once that
  XSERV copies faster, closed by its button.
- **Fast transfer** (`xmodem.js`; the 48GX, and a 49G whose ROM has no
  XSERV, `hasXmodem(model, version)`; a 49G with XSERV copies as fast over it):
  "Fast transfer …(XModem)…" on a variable, in the calculator's "⋯"
  and on a folder's `.hp`; the device leaves `« 'NAME' XSEND »` (or
  `XRECV`) on the stack and ends the server, the dialog says to press
  EVAL (right-shift SYMB on the 49G; "Press the keys for me" on an
  emulated one) and how to start the server again, then offers
  "Reconnect".
- **Not answering**: saturnus-tx's watchdog fails an operation the
  calculator answers at once when it sends nothing for 25 s (Kermit) or
  8 s (XSERV; an XModem transfer its timeout plus a block at the link's
  speed), kind `notAnswering`; the driver posts the device's state with
  the connection after every request (`ProtocolClient.notAnswering`, so
  a tree put's `partial` counts too); `KermitDevice` sets `notAnswering`
  and fires the event, the pane shows "The calculator stopped answering"
  with the model's keys (`restartWords`, as after a restore or a fast
  transfer) and Reconnect.
- **Copies**: rows dragged to the other pane, F5, or "Copy to the other
  pane" in a row's menu; files dragged from the file manager onto a pane
  (and folders, where the browser gives them: `webkitGetAsEntry`), into
  the directory whose row they land on. A calculator's variable becomes
  `NAME.hp`, a directory a folder (or one `.hp`: "Copy as one file"); a
  folder's `.hp` and `%%HP:` text files go as they are, anything else as
  a string, a folder as a directory with its contents. Between two
  calculators, saturnus-tx's copy plan: across families and from a
  48G/GX to a 48S/SX as text, with its warning. Everything a copy would
  warn about (strings, the other family, what is left out) is put in
  one question before anything is sent, then "Replace X?" for what is in
  use, on either side; a directory is never replaced. Rows that were
  previewed also drag out to the desktop (`DownloadURL`, Chromium).
- **Changes**: F2 or "Rename…", Delete or "Purge…" (a calculator),
  "Delete…" (a folder), "New directory…" or "New folder…" in the pane's
  "⋯"; a directory that holds something is asked about with its count
  (on a calculator the purge sends that count, which the calculator
  checks again).
- **Backup and restore**: "Back up…" reads the free memory first and
  says what a backup needs; the backup goes into the other pane's folder
  (or the downloads) as `48GX-backup-2026-10-11-1432.hp`; "Copy everything
  to a folder" (no free memory needed) makes a folder `48GX-HOME-…` of
  `.hp` files there. "Restore from a backup file…" (or a `.hp` row of the
  folder) asks "Replace everything on the calculator?"; the pane then
  says the calculator restarted and offers "Reconnect" (which types
  SERVER again on an emulated one).
- **The queue**: every operation is a job on the places it uses; one per
  place at a time. The running job is said once, in one pane's head
  (`app.ownerOf`: the first of its places shown with a calculator or
  palmtop, a copy's source first, else its folder's; on a narrow screen
  the pane shown): its words (`doing`, "Copying
  ZPAR…"), "2 of 3" while the place has more in its run
  (`JobQueue.progressOf`), the bytes beside the live region, a spinner,
  and Stop where the job can be stopped (a palmtop's). The Transfers list
  under the panes is up only while two or more jobs are under way or a
  failure waits (`JobQueue.fail`, said once by `#queue-alert`, or by an
  error toast while Files is not shown; dismissed one by one or all at
  once); it folds away until it next appears or a failure comes, and its waiting jobs are
  cancellable one by one or all at once.
- **Preview**: on selection, small objects at once and larger ones on a
  click (above 2 KB): programs, algebraics and units as the
  calculator's text (one text transfer, no ROM needed here), data
  objects and GROBs decoded from the binary file (`describe_file`); a
  folder's `.hp` and `%%HP:` files decoded the same way. "Graphics
  screen" in a calculator's "⋯" shows PICT as a GROB, with a button to
  save it.
- **Without Web Serial** (Safari, phones) the page says so and
  offers the emulated calculator; without a folder picker the right pane
  holds the files in this browser.
- **Tests**: `web/test/tx-flows.test.mjs` (pure modules, the device with
  a fake client), `tx-queue.test.mjs` (the queue and the panes' actions),
  `tx-transfers.test.mjs` (the copies over the fake calculator and a
  folder in memory, with the wasm), `tx-folder.test.mjs`,
  `tx-driver.test.mjs` and `tx-bindings.test.mjs` (the protocol stack in
  Node over saturnus-tx's recorded traces, the palmtop's
  `100lx-session.trace` too), `tx-palmtop.test.mjs` (the palmtop in Node:
  `PalmtopFolder` against filer-proto's server, the test package's
  `TxFilerServer` (`crates/filer-test-server`, built by
  `test/build-filer.sh` into `test/pkg-filer/`, never in `pkg/`), on
  `tx-fake-palmtop.js`'s link: listings, get and put
  byte for byte, 8.3 names, delete with the count, a tree copied in, Stop,
  not answering), `tx-page.test.mjs` (headless
  Chrome: the page with the recorded fake link of
  `fixtures/tx-page.trace`, re-recorded by `just tx-page-trace DIR`; the
  two panes with `tx-fake-calc.js` in place of the protocol Worker and a
  folder in memory: drags, drops, replace, purge, rename, the plan's
  warning, the queue, backup and restore; overflow at five widths in both
  themes; no Web Serial; the palmtop through "Add a calculator" with the
  server behind a fake Web Serial port), `tx-e2e.test.mjs` (`just tx-e2e DIR`: the
  emulated 48SX, 48GX and 49G with a folder: round trips byte for byte,
  directories, rename, purge, PICT, the folder copy of HOME and back,
  backup and restore onto a fresh calculator; an emulated 48GX to an
  emulated 49G).
  `web/test/tx-hidden.mjs` is the hidden-tab measurement
  (`kb/docs/saturnus-tx.md`).
