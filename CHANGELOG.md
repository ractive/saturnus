# Changelog

All notable changes to Saturnus. The crates (`saturnus-core`,
`saturnus-objects`, `saturnus-host`, `saturnus-drive`, `saturnus`,
`kermit-proto`, `xmodem-proto`, `filer-proto`, `satx-core`, `satx`), the CLI archives,
the desktop app and the web page share one version.

## 0.13.0 (2026-12-19)

- **The desktop app runs on Tauri 2.13.** On Linux it moves to newer GTK
  bindings (glib 0.22), which closes a security advisory in glib's
  `VariantStrIter`; the system libraries it needs are unchanged.
- **A privacy page**, [ractive.ch/saturnus/docs/privacy/](https://ractive.ch/saturnus/docs/privacy/):
  Saturnus collects no personal data.
- **Fixed: Reload in the "new version" notice did nothing.** When a second
  new version arrived while the notice was shown, Reload still asked the
  first one, which the browser had already discarded: the page stayed as
  it was and the button stayed disabled. Reload now takes the version
  that is waiting when you press it, and becomes pressable again after
  ten seconds if nothing happens.
- **Fixed: Reload no longer takes the new version from under other
  Saturnus tabs.** With other tabs open the notice is meant to say that
  they keep their version, and it now does; before, Reload went ahead and
  the other tabs got the new version's files mid-session. A version that
  fails to install also reports why in the browser console again.
- **A second way to get a 17BII's ROM.** The 17BII's page, its "No ROM"
  note in the app, the About dialog and `saturnus rom fetch --model 17bii`
  name [pioneer-romdump](https://github.com/z5h/pioneer-romdump): the
  calculator draws its ROM on its display and a phone films it, with no
  HP 48. It has worked on its author's English 17BII so far.
- tab-mcp client 0.22.0. Nothing changes for you: the web page does not use
  the removed `BrowserExtension.version` and shows nothing of the tab-mcp
  browser extension's state.
- tab-mcp client 0.21.0. Nothing changes for you: the library no longer
  shows its own question for a WebMCP call, which the web page never used
  (its WebMCP mirror stays off); the relay and desktop questions are unchanged.
- tab-mcp client 0.20.0. Nothing changes for you: its WebMCP mirror,
  which now also offers the tools that ask first, stays off, since the
  web page offers its tools to the browser's AI itself; the desktop
  app's question is unchanged.
- **tab-mcp client 0.19.** The AI dialog's texts follow the library's
  wording: under each connected AI app the switches are headed "Always
  allow" (was "Runs without asking"), with "Always allow everything" (was
  "Allow everything, no questions asked"); the question before a tool
  offers "Allow once" and "Always allow". An AI app now reads "The user did
  not allow this call." for a refused call (was "The user declined"), and
  "The call was cancelled." for a call cancelled while the user was asked.
- **Tools that run without asking.** In the web app's AI dialog, each
  connected AI app has "Always allow": a switch for each tool
  that asks first (store_variable, purge_variable), and "Always allow
  everything". The question before those tools also offers
  Always allow. What you allow is kept until the AI app is disconnected,
  and "Disconnect all apps" ends it too. tab-mcp client 0.18.0.
- **One address for the web app's AI access, and a code of eight
  letters.** The address of the AI access (tab-mcp client 0.17.0) is now
  https://tab-mcp.ractive.ch/s/saturnus/mcp for everyone, the same every
  time. The code you type when your AI app asks for it is eight letters
  (XXXX-XXXX), not six digits. The old addresses stop working: add the
  new one to your AI apps and pair them again. "New address" is now
  "Disconnect all apps": it disconnects every AI app, which then connect
  again at the same address with a new code.
- **AI apps can read the Saturnus guide.** A new tool, read_guide,
  gives the text of the Saturnus skill to any AI app, not only to
  Claude Code with the plugin: the main guide, RPL programming, the
  key-driven models and worked tasks. The instructions tell the AI app
  to read the RPL part before it writes a program.
- **A browser's AI now gets the whole instructions.** Through WebMCP,
  list_calculators returns the instructions with its result. Before,
  they were part of the tool's description, and the tab-mcp extension
  cut that after 1000 characters.
- **The web app gets new versions again.** Its offline copy fetched
  all of a new version's files at once, and the web server answered
  such a burst with dropped connections and errors, so the update
  failed silently and the browser stayed on the old version. It now
  fetches six files at a time and tries a failed file again. A new
  version that was still downloading when the page opened is now
  offered too, and the app also looks for one when you come back to
  its window from another app, at most every five minutes.

## 0.12.1 (2026-11-16)

- **The AI tools no longer call a blinking cursor a running program.**
  Right after a key opened a command line (a cell of the MatrixWriter,
  an edit), the tools could say "running" and suggest ATTN, which drops
  what was typed; they now look for about 300 ms before calling the
  calculator busy. to_stack's note says what CANCEL would lose in the
  EquationWriter, the MatrixWriter and an edit, and run_rpl's refusal
  names to_stack once.
- **The desktop app is now called Saturnus on Mac and Windows**, with a
  capital S like the other apps in the Applications folder and the
  Start menu (`Saturnus.app`, the installers `Saturnus_V_…`). Settings
  and saved calculators carry over; the new installers replace the old
  app, and Homebrew does so on `brew upgrade`.
- **Saturnus, with a capital S, wherever the text names it**: the app,
  the installed web app's name, the desktop app's window and Linux menu
  entry, the command line's messages, the Claude Desktop extension, the
  AI apps' server title and the READMEs. Commands, package names, paths
  and addresses stay lowercase (`saturnus rom fetch`, `saturnus-app`,
  `/saturnus/app/`).
- **The site explains more.** Each model's page answers the questions
  people ask about it (where the ROM comes from, which computers and
  phones run it, moving programs to a real calculator, how close it is
  to the real one), and so does the landing page. A new page, [How
  Saturnus is built](https://ractive.ch/saturnus/docs/how-it-is-built/),
  is for developers: the Rust core, WebAssembly in the browser, the
  Tauri desktop app, the clean-room method and the tests. Search
  engines get page titles that say what each page is and structured
  data for the app and the questions.

## 0.12.0 (2026-11-15)

- **The AI tools know three more screens.** On the 48SX, 48GX and 49G,
  `screen` says "interactive stack" (▲ at the stack, the 49G's HIST),
  "object edit" (an object put on the command line by ▼, EDIT or VISIT)
  and "matrix writer" (the MatrixWriter, also while a cell is typed)
  instead of "unknown" or "program input", each with its own `next`.
  `to_stack` leaves the interactive stack; it presses nothing in an
  object edit or the MatrixWriter, where CANCEL drops changes.
  `read_stack` and the display say when an object is off the stack
  while it is edited.

- **The AI tools know the 48's EquationWriter.** On the 48SX and 48GX,
  `screen` says "equation writer" or "equation view" (its scrolling
  mode, opened by ▼ on an algebraic, where ENTER does nothing) instead
  of "unknown", and `next` says how to leave without losing the formula.
  `to_stack` leaves the view for the EquationWriter and stops there.
  While it is open, `read_stack` no longer lists the EquationWriter's
  working objects as the stack.

- **Linux packages for aarch64.** The .deb and .rpm of `saturnus` and
  `satx` now come for aarch64 too (`saturnus-v<version>-aarch64-linux.deb`
  and `.rpm`, and satx's likewise), with the same static binary as the
  archives, and every package has a build provenance attestation
  (`gh attestation verify <file> --repo ractive/saturnus`).
- Built with Rust 1.100; dependencies updated.
- **Files shows a running transfer once.** The rows being copied keep
  their thin bar, and the head of the calculator's (or palmtop's) pane
  says the job beside a spinner, for example "Copying ZPAR… 2 of 3",
  with Stop there where the job can be stopped. "Putting ZPAR…" in the
  head and the Transfers bar for a single job are gone.
- **The Transfers list appears only when it has something to add:**
  several jobs under way, or a failed one. It folds away, and a failed
  job stays there, with what went wrong, until you dismiss it, instead
  of an error message at the bottom of the window.
- **Reading a directory is said once, with a spinner:** in the pane's
  status ("Reading HOME…"), with a spinner in the list instead of a
  second "Reading the directory…" and no "…" in the tree. With reduced
  motion the spinner stands still.
- **"Files in this browser" explains itself.** An ⓘ beside the name
  says where the files are (the browser's own storage for the site,
  not your disk, so Finder or Explorer does not show them), how they
  come in and go out, how long they stay, and why there is no folder in
  Firefox and Safari.
- **The list no longer flashes after a copy.** When a file arrives in
  the directory shown, or you rename or refresh it, the rows stay until
  the new listing replaces them, instead of a spinner in between. The
  tree keeps its folders while it reads a directory again. A directory
  you open for the first time still shows the spinner.
- **Files connects to the palmtop again after its session ended
  there.** When you end the session on an HP 100LX or 200LX and come
  back to Filer later, the next step in Files, such as Refresh, used to
  fail with "The palmtop stopped answering" and you had to reconnect.
  Files now connects again by itself and carries on. The palmtop's
  setup steps also say not to press Remote (F6): in server mode Filer
  waits for Files by itself.
- tab-mcp client 0.12.1: the question before store_variable and
  purge_variable shows more invisible characters in the arguments and
  the AI app's name as `\uXXXX` (controls, spaces other than the plain
  one, the Braille blank, lone surrogates). The connect dialog's changes
  don't apply: saturnus has its own.
- tab-mcp client 0.13.0. Nothing changes for you: its new WebMCP
  mirror stays off, since the web page already offers its tools to the
  browser's AI itself, and the desktop app's question keeps "Always
  allow" for AI apps that name themselves.
- tab-mcp client 0.14.0. Nothing changes for you: saturnus's question
  is answered with Allow or Don't allow, and The AI's calls would show
  "not answered" for a question nobody answered.
- tab-mcp client 0.15.0. Nothing changes for you: its new way to offer
  the tools without a relay (to a site's own assistant) is not used.
- tab-mcp client 0.16.1. The confirmation's "Always allow" is now
  "Allow until reload", left of Allow. A consequential tool's
  description tells the AI app that the user may be asked, and the
  tools list their result schemas (`outputSchema`), in the browser and
  the desktop app alike. The AI's calls note each scheduled reconnect
  attempt ("Try 1 failed. Next try in 10 s"); the client no longer says
  when an attempt starts. Disconnect of an AI app in the dialog says why
  when the relay refused it or did not answer; when the connection to
  the relay breaks before the relay answered, the dialog keeps saying
  that the connection broke.
- tab-mcp client 0.16.2. Nothing changes for you: the client no longer
  reads the address secret under its old default key, and saturnus
  keeps it under its own key.

## 0.11.0 (2026-11-09)

- **Files reaches an HP 100LX or 200LX palmtop.** "Add a calculator…"
  has a third choice, "An HP 100LX or 200LX palmtop": it says how to
  put the palmtop's Filer in server mode, warns that the palmtop's cable
  must never go on an HP 48 or 49G (nor a 38G cable on the palmtop), and
  connects at 19200 baud (a faster speed under "Use a fixed speed", with
  the warning that the palmtop may lose bytes above 19200). The pane
  shows the drives, then directories and files with their size and DOS
  date; copy both ways, rename, delete (a directory with everything in
  it, after the question), make directories and download, in the web app
  and the desktop app. Names are DOS 8.3: a longer one is left out with
  the reason. A copy can be stopped while it runs; a palmtop that stops
  answering gets its own card with Reconnect. Tested against
  filer-proto's own server; not yet tried on a real palmtop.
- **filer-proto: `Session::cancel`.** A running job stops at its next
  reply with `JobError::Cancelled`, the session kept: a get closes its
  file, a put closes it and deletes the part written.
- **The calculators for your browser's own AI (WebMCP).** In a browser
  with WebMCP (Chrome 149 and Edge 150 try it out on saturnus's site),
  the app offers its AI tools to the browser's AI as well, with no
  address or code: the tools for the calculator Calculator shows and
  for every calculator the AI has listed. The display comes as text
  unless the AI asks for a picture. The app adds no question of its
  own; it marks the store and purge tools as needing care, and the
  browser or its AI decides whether to ask you (Brave's Leo asks before
  every call). The calls show in The AI's calls.
  Connecting an AI app through the dialog works as before, beside it.
- **A cancelled AI call stops at once.** When an AI app gives up on a
  call, the tool stops waiting for the calculator, presses no more keys
  and drops the keys it had queued that the calculator has not played
  yet, so the next call starts clean.
- **Files works with XSERV on the 49G.** Type `XSERV` on the 49G
  instead of `SERVER`, and Files finds it by itself: it lists, copies
  both ways, makes, renames and purges, about twice as fast as with the
  Kermit server. For what XSERV can't do (text files, files kept as
  strings, the graphics screen, backup and restore) Files starts the
  Kermit server inside XSERV and comes back to XSERV afterwards.
  Disconnect ends XSERV. Connected to a 49G over the Kermit server,
  Files says once that XSERV is faster. The sizes in the list are the
  same with either server.
- **Files is simpler.** "Add a calculator…" shows the keys that start
  the server for every model at once (Files reads the model and the
  server from the calculator), with a fixed speed under "Trouble with
  the cable?" instead of a Settings dialog. A 49G with XSERV (ROM 1.11
  on) has no fast transfer in Files any more: XSERV copies as fast
  without the steps; the 48G, the 48GX and a 49G with an older ROM keep
  it. A restore, a fast transfer and a calculator that stopped answering
  all say how to start the server again with the same keys as the
  connect step (`XSERV` on a 49G that ran it, else `SERVER`). A 38G, 39G or
  40G is asked for once: "Add a calculator…" opens the serve screen
  with the cable chosen, and a kept 38G, 39G or 40G ROM in "Add an
  emulated calculator…" opens it with that calculator. The Change menu
  uses the same labels as the empty pane.
- **A calculator that stops answering says so.** When the calculator
  sends nothing while Files waits for it (its server ended, the cable
  came loose), the pane says "The calculator stopped answering" after
  about 8 seconds on XSERV (more while a file moves) or 20 to 25 on the
  Kermit server, instead of two
  minutes of retries and a protocol message under a status that still
  said "Connected"; Reconnect connects again.
- **`satx` knows XSERV.** `satx info` says which server answered, and
  `satx ls`, `get`, `put` and the other Kermit commands say so when the
  calculator runs XSERV, and how to go on. `satx xserv quit` ends
  XSERV, `satx xserv mem` gives the free memory as a number, and `satx
  xserv ls` gives the sizes `satx ls` gives.
- **`satx lx`: files on an HP 100LX or 200LX palmtop.** satx talks to
  the palmtop's built-in Filer in server mode over the serial cable:
  `satx lx drives`, `ls` (a directory, a file or a pattern), `get` (with
  the palmtop's date), `put` (with the file's date; an existing name only
  with `--overwrite`), `rm`, `mkdir`, `rmdir` and `mv`, at 19200 baud by
  default (`--baud`). The help says how to set the palmtop up. Tested
  against BSD Filer, a Unix emulation of the Filer server, not yet on a
  real palmtop.
- **New crate `filer-proto`:** the Filer protocol of the HP 100LX/200LX,
  sans-IO and for wasm32 too: framing and CRC, the commands and their
  error codes, a client with HP's timing and retries, the file manager's
  request sequences, and a server for tests.
- **`satx` reads a 49G whole.** The 49G sends each stack level only as
  wide as its display (20 characters on ROM 1.18), without saying so, so
  `satx info` and `satx settings` failed on IOPAR on a real 49G, and the
  version came out cut (`Version HP48-C Revisi`). IOPAR is now read item
  by item and VERSION in short pieces, and the stack is left as it was.
  Files gets the whole version too.
- **`satx` reads numbers in any display mode.** IOPAR, free memory and
  the version's lengths were read as the display showed them, so in
  `0 SCI` 9600 baud came back as 10000 (`1.E4`), and `satx settings`
  wrote that back. satx now switches to STD for these reads and puts
  the user's flags back in the same exchange (`RCLF` … `STOF`), with
  the fraction mark `,` too.
- **`satx run` and the REPL say when a level may be cut.** A string,
  list, program or algebraic that ends before its closing delimiter is
  marked in the text and as `cut` in the JSON, with a hint to store it
  and get it as text (`:get NAME --ascii` in the REPL, which `:get`
  now takes).
- **The CLI's end-to-end script works on a real calculator.** The aborted
  command's step waits until the REPL has sent it, and its loop takes
  seconds on a 48SX, not hours. A PICT that was empty is left empty
  (`PICT PURGE`), not as a blank 131x64 picture.

- **Fast transfer by one key.** Files and `satx --protocol xmodem` no
  longer ask you to type `'PRG' XSEND` on the calculator: they put the
  command on its stack as a program, `« 'PRG' XSEND »`, before server
  mode ends, and you press EVAL on a 48G or 48GX, or (with satx)
  right-shift, then SYMB on the 49G (which has no EVAL key). For an emulated calculator,
  "Press the keys for me" presses them. A transfer you cancel before
  pressing the key leaves the stack as it was: the reconnect takes the
  program off again (with satx, the backspace key drops it).
- **Starting the server again after a fast transfer.** On a 49G satx
  now says to type `SERVER`: right-shift, then → can start the 49G's
  XModem server instead. On a 48G or 48GX right-shift, then → stays.
- **Disconnect lets go of the serial port.** When the calculator did not
  answer the end of server mode (its server had stopped, or another
  server ran), Disconnect held the port for over two minutes of retries.
  It now waits 30 seconds (room for one resend), then lets go of it.
- **A 38G, 39G or 40G sees new files at once.** Files reads the served
  folder again each time the calculator asks for its list (every RECV),
  so a file put into the folder while serving is offered without
  serving again.
- **The reference knows the 49G's EVAL.** `saturnus ref EVAL` and Search
  give right-shift, SYMB on the 49G, which has no EVAL key of its own.
- **The Reference tab names search's key.** "Click a command to see its
  details. ⌘K searches from anywhere" (Ctrl+K off the Mac, or the key
  you chose).
- **Pressed buttons keep their look under the pointer.** Set only, a set
  flag's cell, the packets button, Pause and others no longer turn grey
  under white text on hover; the docs' current model chip is readable in
  the dark theme.
- **The home page says which is which.** "Add an emulated calculator"
  and "Connect a real calculator" instead of "New calculator" and
  "Connect a calculator".
- **Firefox has Web Serial.** Files offers a calculator on a cable in
  Firefox too (seen in 159), and the notes for a browser without it name
  Chrome, Edge and Firefox.

## 0.10.3 (2026-11-05)

- tab-mcp client 0.10.0: its dialogs set `margin: auto`, so they stay
  centred under a CSS reset; the web page's confirmation looks the same,
  since its CSS resets no margins.
- **Quitting the desktop app saves the calculator.** Cmd+Q on a Mac now
  saves an unsaved change, as closing the window always did.
- **A fresh start keeps what it should.** In the app and on the web page,
  a ROM that doesn't boot no longer deletes the kept state, and a ROM
  that boots as another model reads or clears that model's state, not
  the one asked for.
- **A failed write leaves the old file.** The desktop app's saved files
  and its AI access setting, and a file `satx get --force` replaces, are
  written to the side and then moved into place. `satx get` removes a new
  file it could not finish. In a directory where `satx` can't create a
  file, `--force` still writes in place, so a failed write there loses
  the old content.
- **A variable name with `@` is refused.** The calculator reads `@` as
  the start of a comment, so `satx` and Files no longer take such a name.
- **A directory that isn't there changes nothing.** `satx --dir`, `satx ls
  PATH` and the REPL's `:cd` and `:ls` leave the calculator where it was
  when a name in the path is missing, not part of the way down it.
  `satx xserv` goes back to HOME, as XSERV can't say where it was.
- **A backup that fails no longer leaves its copies behind.** `satx backup`
  and Files remove the copy in port 0 when the calculator runs out of
  memory, and a backup of an emulated calculator whose server stops
  answering removes what it made, as stopping one does. A port copy it
  can't be sure of stays, and the error says so.
- **Files replaces a variable with a long name.** The swap goes out as
  three commands when it doesn't fit in one packet. A name too long even
  for that is refused, and the old variable stays.
- **Smaller `satx` fixes.** `satx rm X X` deletes X once instead of failing
  on the second. `satx repl --json` sends nothing more once its reader has
  closed, not even to get back in step.
- **Smaller emulator fixes.** A transfer that fails lets go of a key it
  held down. A UART break that is looped back and let go early leaves the
  receiver idle (inferred: the manual covers a full break only).

## 0.10.2 (2026-11-01)

- **The Windows binaries start without the VC++ runtime.** `saturnus.exe`
  and `satx.exe` link the C runtime statically, so they run on a Windows
  without the VC++ Redistributable (from the zip, Scoop or winget). A
  bare `saturnus` or `satx` prints its short help and exits 0 instead of
  an error.
- **The desktop app saves the calculator without holding it up.** The
  auto-save is written on a thread of its own, so a key pressed while
  the 49G's state is written is no longer delayed; only the newest
  state waits to be written, and a boot, a fresh start and closing the
  window wait for it.

## 0.10.1 (2026-10-31)

- **"Download for Mac" and "Download for Windows".** The README and the
  landing page link the newest desktop app directly. Each release now
  also has `saturnus-mac.dmg`, `saturnus-windows-x64-setup.exe` and
  `saturnus-windows-arm64-setup.exe`, copies without the version (so
  `releases/latest/download/` finds them), and its notes start with
  links to its own Mac and Windows installers
  (`scripts/release-downloads.sh`).
- **The landing page says "in your browser or as an app".** Open
  saturnus, Download for Mac and Download for Windows sit side by side at
  the top; the Open and Start it buttons carry the saturnus mark, the
  download buttons the Apple and Windows marks.
- tab-mcp client 0.9.1: its connect dialog's "How do I add it?" row and
  guide link changed; the web page shows only its confirmation, which is
  unchanged.
- **The old addresses stop serving the service-worker kill switch.**
  `/saturnus/sw.js`, `emulator/` and `transfer/` are gone from the site.

- **AI apps see saturnus's icon.** The web page sends its icon with the
  server's information (tab-mcp client 0.9.0), for the AI app's
  connector list: the installed app's touch icon, which the published
  page links.

## 0.10.0 (2026-10-26)

- **The saturnus skill and the Claude Code plugin.** An optional skill
  (`plugins/saturnus/skills/saturnus/`, the open Agent Skills format)
  adds what the tools do not say: RPL programming, the models'
  differences, the screens that catch key presses, known ROM bugs and
  worked examples. The Claude Code plugin brings the skill and the
  desktop app's calculators in one install: `/plugin marketplace add
  ractive/saturnus`, then `/plugin install saturnus@saturnus`. It holds
  no key; it reads the one the desktop app writes. Docs page "AI apps".
- **Add your AI app in one click.** "Connect your AI app" has Add to
  Cursor, Add to VS Code, Copy for Claude Code and Copy for Codex, on the
  web page and in the desktop app.
- **The 49G types right after it starts, and takes long programs.** Text
  sent while the start-up question ("Try To Recover Memory?", "Memory
  Clear") was still showing failed; now saturnus answers it and types
  once the calculator is ready. A program that runs longer than 30 s is
  waited for up to 120 s, and the AI tools no longer show a running
  program's working objects as the stack. The 49G's algebraic-mode echo
  (`CF(-95)` and the like) now reads as typed.
- **The AI tools see the 28S's command line.** run_rpl refuses while a
  line is open, as on the 48, and read_display includes its text.
- **Screen images about ten times smaller**: downloads, the clipboard
  and the AI's images are two-colour PNGs.
- **The docs** at <https://ractive.ch/saturnus/docs/>: a page per
  model, how the Saturn works, moving files to a real calculator (cables,
  Kermit and XModem as a practical guide, satx, Files, HPComm and
  HPGComm), the AI apps, and the command reference for all twelve
  models, with `llms.txt` and each page's Markdown for AI apps. Links to
  other sites open in a new tab.
- **Menu-key tooltips on the 42S, 27S, 17BII, 17B, 19BII and 28S.**
  Hovering a menu key (the 42S's top row, A to F elsewhere) names the
  label above it as iteration 66 does on the 48: `→DEG · To degrees`,
  `N · Number of periods`, `°C · Degrees Celsius`, `TVM menu`, on the
  28S `DUP · Duplicate`. The 42S and the Pioneers keep the six label
  texts in RAM; the host reads them while the LCD draws their boxes
  (the buffer outlives the menu) and the page names them from the key
  reference, telling a label of several menus apart by the other labels
  in the row. Names the user gave (Solver variables, list and program
  names) and labels in another language keep the key's own tooltip. The
  28S keeps only the menu's number and page; its labels come from a
  table `saturnus-refgen menus28` reads off the display, every menu
  against the Reference Manual's menus (USER, custom menus and the
  Solver's variables are not named). On every model with these
  tooltips, the 48 too, a key that runs a command adds `⌘K: look up
  EXPAN` (`Ctrl+K` on Windows and Linux, the Search key as bound), and
  that key pressed over it opens Search with the command typed. Source:
  wiki `hardware/hp42s`,
  `hp27s`, `hp17bii`, `hp19bii` ("Menu labels in RAM"), `hp28s` ("Menu
  in RAM").
- **Dependencies updated to their latest versions** (2026-10-26):
  Tauri 2.12 for the desktop app (its rust-version 1.90), rustyline 19
  for satx's REPL (satx's rust-version 1.95), the compatible crate
  updates and the CI actions.
- **Menu-key tooltips name what the screen shows (48SX, 48GX, 49G).**
  Hovering a menu key (A to F, the 49G's F1 to F6) names the label above
  it with the command reference's full name: `EXPAN · Expand products`,
  `VECTR menu`, and in the VAR menu the variable and its type
  (`A7 · variable (real number)`). The host reads the current menu and
  its page from RAM (no keys pressed), the keys from the ROM's own menu
  definitions and the VAR menu's from the current directory, and sends a
  new `menu` event only when they change (web/protocol.md). While a form
  or choose box has the keys, or for a menu the ROM builds in RAM (the
  49G's TOOL), the tooltip stays the key's own. Source: wiki
  `hardware/hp48-system-ram`, "Menu" (the page field added there).
- **Self-tests in the ON menus of the 28S, 38G, 39G, 40G, 27S, 17B,
  17BII and 19BII**, each saying how to leave it: Restart (ON+▲ on the
  28S, ON or CLR + menu key 3 elsewhere). The 38G, 39G and 40G also get
  their continuous test; on the 39G and 40G Restart is now held 2 s,
  the only way out of it, and on the 19BII too (a 1 s hold was not taken
  during its self-test). Source: wiki `hardware/*-keyboard`, "Leaving the
  tests".
- **Unprinted key functions and ON menus on the other eleven models.**
  The tooltips, ghost labels and the ON key's menu now cover every
  model, from each model's keyboard page in the wiki. The 48SX: ⌥ shows
  SERVER over PRG, EQ CAT over 9, CLVAR over DEL and lights MODES,
  MEMORY, SOLVE, PLOT, STAT and UNITS green where → opens their other
  menu; STACK, CMD, ARG and MENU say they are LAST STACK and the rest;
  its ON menu prints with ON+MTH and holds ON+A+F a second of the
  calculator's own time. The 49G:
  the tooltips add what a held shift does ("With the left shift held
  down: MODES menu") and → ▶'s two servers (tapped XModem, held
  Kermit); its cursor pad has no label slot, so no ghosts there; its ON
  menu uses F3, F4 (the tests menu, asked first: test 9 formats the
  flash) and F1+F6. The 28S, 38G, 39G, 40G
  and 19BII: the shifted cursor and SETUP functions in the tooltips,
  OFF over the 19BII's ON. ON menus everywhere (EXIT on the 42S, CLR on
  the 27S, 17B and 17BII), each memory clear asked first; the keys of a
  combination go down together, which the Pioneers' memory clear
  needs. Sources: wiki `hardware/hp48sx-keyboard`, `hp49g-keyboard`,
  `hp28s-keyboard`, `hp38g-39g-keyboard`, `hp42s-keyboard`,
  `hp27s-17b-17bii-keyboard`, `hp19bii-keyboard`.
- **The 48GX's unprinted key functions on the drawn calculator.** A
  key's tooltip lists what each shifted click does, printed or not:
  "⌥-click: Kermit server (not printed)" on ▶, "ARG (LASTARG)" on EEX,
  "⌃-click: SOLVE menu" on 7 (left shift on an application key opens
  its command menu). Holding ⌥ (Alt) shows SERVER above ▶ and REVIEW
  above ▼ as ghost labels in italics, lit like the printed ones, in place of SWAP and VIEW (which ⌥
  does not reach) until it is released; holding ⌃ (Ctrl) lights SOLVE,
  PLOT, I/O and the other application labels in the left shift's
  colour. Sources: wiki `hardware/hp48gx-keyboard`.
- **The 48GX's ON key has a menu.** A long press or a right-click on ON
  offers Restart (ON+C, clears the stack, keeps the variables),
  Self-test (ON+D), Print display (ON+1) and Reset memory (ON+A+F, asks
  first); the command palette has the same four. A tap on ON still
  presses ON (on release, so a long press never cancels a command line);
  ⌃-click is still CONT.
- **The AI's screen images follow Screen images.** read_display,
  press_keys, run_rpl, to_stack and run_function return the display in
  the LCD's colours or black on white, as the setting says (before:
  always black on white); a call's optional `look` ("lcd", "bw")
  overrides it. The AI's LCD image is drawn at the normal contrast, so
  a display turned light still reads.
- **A calculator's state is kept 1 s after the last change, not 5 s.**
  A reload a few seconds after a change brought back the state from
  before it (the save on leaving the page does not always land).
- **A key's tooltip writes its commands in capitals.** It starts with
  the printed label: "NXT (alpha L)" in place of "nxt (alpha L)"; a
  glyph or math label adds the key's name, "▶ (RIGHT, alpha R)". The
  shifted functions are in capitals too (math such as x² stays as
  printed), and on a Mac the shift clicks use the Mac's signs:
  "⌃-click: PREV", "⌥-click: MENU".
- **Every store or purge by an AI app asks.** On the web page the
  question before store_variable and purge_variable no longer offers
  "Always allow" (tab-mcp client 0.8.0, where it is off by default).
  The desktop app keeps it for AI apps that named themselves.
- **When another tab takes the address**, "Connect your AI app" says
  who: "Opened in another tab" for a tab of this page in this browser,
  else a warning that another tab or program took over this page, with
  New address, which disconnects the AI apps from the old address
  first.
- **An AI learns the 49G's mode before its first `run_rpl`.**
  `list_calculators`, `read_stack` and `read_display` now say
  `"mode": "algebraic"` or `"rpn"` on the 49G, read from flag -95 in
  memory (no key pressed), as `run_rpl` did. An AI can run `CF(-95)`
  first instead of failing with "Invalid Syntax". `list_calculators`
  gives it only for a 49G the app shows or a tool already used (a
  listing connects to nothing); it is left out while the 49G starts.
- **AI tools take all of the 48's character codes.** `run_rpl` and
  `store_variable` typed a code such as `\GS` with its backslash, so `'\GS(I=0,1000,1/I!)' \->NUM`
  gave "Invalid Syntax" on the 48GX. Now every code of the ASCII
  transfer table (`\GS` Σ, `\v/` √, `\pi` π, `\<=` ≤, `\Ga` α, `\oo` ∞,
  `\nnn`, `\\` for a backslash) is read as its character first, on the
  48SX, 48GX and 49G. The 28S takes the codes of the characters it has
  keys for and says which ones when given another. The editor's text is
  typed as before.
- **The Memory pane closes at every window width.** With the window
  just over 1000px wide and the side panel open, the pane was wider
  than the room left beside the calculator and its close button lay
  past the window's edge. Now the three fit the window: the pane gives
  way down to its smallest width, then the side panel narrows while
  the pane is open and gets its width back when it closes.
- **Add to Cursor and Add to VS Code work in the desktop app.** Its
  window did not follow the apps' install links, so the buttons did
  nothing; the app now opens them with the system (only those links).
  On macOS and Linux the dialog says so if the app is not installed.
- **"Connect your AI app" is easier to follow.** The browser's dialog
  shows the state under its title, then the two steps: the address with
  the ways to add it to your AI app, and the pairing code, large in a
  box like a display, with Copy code. The connected apps are rows with
  their Disconnect. The same wording, on a phone too. The desktop app's
  dialog has the same look, and so does the question before a variable
  is stored or purged (tab-mcp's client 0.7.0, styled with the page's
  colours).
- **One Kermit client for the emulated calculator.** The ROM-gated
  Kermit tests and the reference generator (`saturnus-kermit`) run the
  Kermit client of the app's hidden writes
  (`saturnus_host::transfer::Exchange`, now public and generic over the
  wire's `Line`) instead of satx-core's `Machine`. satx-core loses
  `Machine::set_emulated_link`, which only they used: a host command's
  `C` is always sent once and device names are always refused. No
  change for users.
- **AI access in the desktop app.** AI apps on this computer (Claude
  Code, Codex, VS Code, Cursor) can use the calculator in the desktop
  app, with the same tools as on the web page and without the internet.
  Turn on "Let AI apps on this computer use the calculators" in
  "Connect your AI app…" (off by default) and add the app with a link or
  a command from there. Storing or purging a variable asks you first.
- **Claude Desktop.** "Add to Claude Desktop" in the desktop app's
  "Connect your AI app…" installs an extension that connects Claude
  Desktop to the desktop app's calculators and starts saturnus when
  Claude needs one. The extension holds no key: it reads the one the
  app writes for your user account, and sends it only after saturnus has
  shown that it holds the same key. Also on the docs page "AI apps".
- **The AI tools know what is on the screen** (48SX, 48GX, 49G). Each
  result says what has the keyboard (the stack, a command line, an input
  form, a choose box, a message, the graphics screen, a halted program)
  and what to press there, read from the calculator's memory. Run RPL no
  longer types into a form's field: it refuses with how to leave, and
  the new tool "to_stack" presses CANCEL until the stack is back. The
  libraries: `saturnus-objects::screen` and the protocol command
  `uiState`.

## 0.9.0 (2026-10-21)

- **AI access on the web page.** Your AI app (Claude, ChatGPT, Claude
  Code) can use the calculators in your browser tab: read the display and
  the stack, press keys, run RPL, store and read variables, look up
  commands. Connect it from the sidebar or the command palette ("Connect
  your AI app…"): add the address shown as a custom connector or MCP
  server and type the 6-digit code when your AI app asks for it. It goes
  through the relay https://tab-mcp.ractive.ch (privacy notice:
  https://ractive.ch/tab-mcp/). Storing or purging a variable asks you
  first ("Allow", "Always allow" or "Don't allow"). Web page only; the
  desktop app has no AI access.
- **The sidebar says AI access's state** ("Claude is connected",
  "AI access lost · reconnecting…") with Disconnect; a broken connection
  is tried again by itself until it is back.
- **The AI's calls**: for those who want to watch, a panel beside the
  calculator lists every call an AI app makes, with its arguments and
  how it ended, and the connection's events. Closed by default; open it
  from "Calls" in the sidebar or the command palette.
- The libraries, the CLIs and the desktop app are unchanged apart from
  the version.

## 0.8.1 (2026-10-19)

- **The desktop app for ARM**: installers for Windows on ARM (`.msi` and
  setup `.exe`) and Linux aarch64 (`.deb`, `.rpm` and `.AppImage`), built
  on GitHub's ARM runners beside the x86_64 ones.

## 0.8.0 (2026-10-19)

- **A command reference for every model.** Search and `saturnus ref` now
  cover the 42S, 27S, 17BII, 17B, 19BII, 28S, 38G, 39G and 40G as well as
  the 48SX, 48GX and 49G: what each function does, the keys that reach it,
  its manual page and examples run on the emulator.
- **Run a function from Search on every model.** On the 42S and the menu
  models Search presses the function's keys (on the 42S, XEQ and its name
  where it has no key); on the 28S it types the name and presses ENTER;
  on the 38G, 39G and 40G it puts the function on HOME's edit line. A
  pending shift or ALPHA is cancelled first.
- **Comments on examples** where the input alone does not say what it
  shows ("1h30m plus 2h45m gives 4h15m"), and a **Note** where a ROM gets
  a result wrong (the 48SX's HMS+, the 38G's ACOT in DEG mode).
- **Fix:** at 2×, 4× and Max a key held by you runs at normal speed, so a
  tap stays a tap. Before, the 42S showed NULL and dropped the key, and
  the 48 and 49 repeated it.
- **Plainer wording** in the app, Files, the desktop app, the CLIs, the
  READMEs and the crate docs; error messages with real plurals.
- The ROM note says how to read a 42S, 27S, 17BII, 17B or 28S ROM out of
  your own calculator (Christoph Gießelink's Emu42 page).
- The landing page: a card and a history dialog for each model, the
  desktop app's cask in the install lines.
- The libraries: `saturnus-host` has the protocol command `entryModes`
  (the 28S's lower case and Menu Lock); no breaking changes.

## 0.7.0 (2026-10-18)

- **Calculators and ROMs on the home page.** Choosing, switching, giving
  a ROM and removing a calculator happen on the home page (⋯ menu with
  Change ROM… and Remove, "New calculator" with Choose… and Download);
  "Start the last calculator when the app opens" picks the start page.
  The Calculator panel shows the ROM with Change ROM… and links home.
- **Command reference**: long names (RSD "Residual", DUP "Duplicate"),
  shown in the entry and the list and found by search; Run and Type for
  the command itself; examples as the stack before and after the
  command; the menu tree and the list scroll inside their card.
- **One look** for the panel, the memory view and the home page: cards,
  bold headings, the panel grouped into ROM, Clock, Speed and Display.
- No Files link and no Edit button on models without them; the tour
  points out Control- and Option-click for the shifted functions; the
  storage line explains Keep permanently.

## 0.6.0 (2026-10-17)

- **One app.** The emulator and saturnus tx are one app, "saturnus",
  with a home page that lists your calculators and two views,
  **Calculator** and **Files**. On the web it lives at
  <https://ractive.ch/saturnus/app/>; `/saturnus/emulator/` and
  `/saturnus/transfer/` are gone (their old installed apps retire
  themselves and open the new address). Kept ROMs, saved states and
  settings stay where they were.
- **Files beside the calculator**: switching between Calculator and
  Files never reloads the page or stops the calculator; a transfer goes
  on whichever view is shown.
- **One desktop app.** `saturnus-tx` is no longer a separate desktop
  app: the saturnus app has Files, with serial ports, the computer's
  folders (the same safety net for changes) and Files on the running
  calculator through the native engine. One cask, `saturnus-app`; the
  `saturnus-tx` cask is gone. Folders picked in the old tx app are not
  carried over.
- **Files**: `..` goes up a folder, folders have a filled icon and
  semi-bold names; Settings works on the emulator's calculator;
  "Show the cable" is "Show the packets", hidden where there are none.
- **One WebAssembly package** for the whole web app (1.3 MB, 0.5 MB
  compressed).
- The libraries are unchanged apart from the version.

## 0.5.0 (2026-10-14)

- **`satx get X` writes `X.hp`** (binary) or `X.txt` (`--ascii`) instead
  of a file named `X`, the names `%XX`-escaped as saturnus tx writes them
  (`A?B` is `A%3FB.hp`); the same for XModem get, `xserv get` and the
  REPL's `:get`. `-o` still names the file. `satx put A%3FB.hp` stores
  `A?B` (the escapes are read back). Breaking for scripts that relied on
  the old name; there is no flag for it.
- **Breaking, `saturnus-objects` API:** it no longer returns
  `anyhow::Error` (and no longer depends on anyhow). The decoder
  (`decode`, `decode_at`, `object_size`, `element_size`, `records`,
  `Record::at`, `Real::from_body`, `Integer::from_nibbles`) returns
  `DecodeError { offset, reason, address }`, which says where and why the
  nibbles are not an object; everything else returns
  `saturnus_objects::Error`, whose variants (`NotSetUp`, `NoUserMemory`,
  `Decode`, ...) let callers match a case instead of its text. Messages
  are unchanged, `{:#}` shows the chain as before. `saturnus-host`'s
  `Error` gains an `Objects` variant.
- **Breaking, `satx-core` API:** `satx_core::names` (`FileKind`,
  `Format`, `file_name`, `var_name`, `folder_name`, `dir_name`,
  `backup_file_name`, `escape`, `unescape`) moved there from saturnus-tx;
  `var_name` and `dir_name` fail with the new `Error::FileName`, and a
  stalled transaction with the new `Error::Stalled`. `kermit-proto`'s
  `Client` gains `accepted()`, the count of packets taken as new.
- **Breaking, `saturnus-host` API:** the emulated serial wire is one
  public module, `saturnus_host::wire` (its rules as constants, a
  resumable `Wire`); `transfer::SERVER_CAP_MS`, `TURNAROUND_MS` and
  `FINISH_SETTLE_MS` give way to its `SERVER_CAP`, `TURNAROUND` and
  `FINISH_SETTLE`. The ROM-gated Kermit tests and the command
  reference's generator now run that wire, so its shortest read wait is
  10 ms there too (it was 1 ms); the reference regenerates unchanged.
- **A Kermit transfer that makes no progress ends.** A peer that keeps
  the line busy without a new packet (one packet replayed, noise) is
  cancelled after timeout x (retries + 2) + 1 s with "no progress for N s", in
  satx, saturnus tx and the transfer page.
- **The desktop saturnus tx app changes files only where you let it.**
  It still shows every folder on the computer, but it reads and changes
  files only in your home folder and in folders you chose with "Open a
  folder…"; elsewhere it says "… is outside the folders this app may
  change. Open it with "Open a folder…" first." Folders you choose are
  remembered across runs, so a USB stick is chosen once. It never
  deletes your home folder or a folder directly in it (Documents,
  Library) with what is inside, and the aplet server never writes into
  the home folder itself. These checks are in the app, not the page.
- **Recent folders in saturnus tx.** "Show in this pane" lists the last 8
  folders the pane showed, one click to reopen one (in Chrome and Edge
  the browser's permission is asked in that click), and "Clear recent
  folders". In the browser this replaces the one folder kept before:
  choose it once more.
- **The desktop saturnus tx app offers the emulator app's ROMs.** The ROMs
  you set in the saturnus desktop app show under "Add an emulated
  calculator" and for the aplet server, and run as the app's own private
  calculator; a ROM file changed since it was chosen is left out.
- **The web pages no longer wait forever on a calculator that stopped.**
  A request to a calculator whose worker crashed, or that the shared
  worker had taken for gone, got no answer and the page waited; a page
  whose Web Lock the browser refused was taken for closed at once. Now
  every page checks every 5 seconds while it waits that the calculators'
  worker still answers, and says "The calculator stopped; reload the
  page." when it does not; a calculator whose emulator core fails is
  stopped (not saved) and every page on it says so. Stopping a
  calculator while a long send types no longer holds every other
  calculator for up to 20 seconds.
- **saturnus tx works the emulator's calculator without typing on it.**
  Connected to a calculator the emulator keeps, tx no longer types
  SERVER or holds its serial port: it reads and writes the memory
  directly, between the emulator's own keys, so ATTN or a command line
  in the emulator never leaves tx waiting (it says at once that the
  calculator is busy there), a variable typed in the emulator shows in
  tx at once, and "Back up" and "Get as text" work as on a cable.
  Restore, the graphics screen and the fast transfer are not offered on
  the emulator's calculator: Load state and the "+" above the display
  cover them. The emulator says "Connected to saturnus tx · Show" while
  tx works its calculator, and a calculator's serial port cannot be
  opened while two pages share it. Disconnecting shows "Disconnecting…"
  while it waits. A request from one tab to the other that the other tab
  misses (still loading) now loads it with the request instead of being
  lost.
- **Drop a calculator file on the drawn calculator** (48SX, 48GX, 49G)
  to store it in the current directory; a ROM dropped there is still a
  ROM, and boots before the files dropped with it are stored.
- **The links between the pages read "Files" and "Calculator"**, and the
  landing page leads with "saturnus: classic HP calculators in your
  browser".
- **Two tabs without a shared worker no longer overwrite each other's
  saved calculator.** Where a tab runs its calculators on its own (a
  browser without SharedWorker, or another saturnus tab on an older
  version), only one tab per model keeps that model's state; the other
  says so, and the panel says when the tab runs on its own.
- **saturnus tx names calculators as the emulator does** ("Emulated HP
  48GX"), calls a ROM file "Emulated calculator" until it has booted,
  refuses a file larger than any ROM, keeps only the names of what it
  downloaded, keeps the ⋯ on the pane's header row on a phone ("Open in
  the emulator" moves into it), and does not offer a row whose name has
  a colon for dragging to the desktop.
- **Small things in the emulator.** A first visit says "No ROM yet.
  Choose any model's ROM file; saturnus recognises it." instead of
  naming the first model's ROM; the tour's offer goes away at the first
  key press; the Edit pencil with nothing to edit no longer looks like a
  button held down; links and small accent text are darker (4.5:1 on
  every surface); the message about a tab on another version says what
  to do.
- **Serving a folder to a 38G, 39G or 40G no longer overwrites your
  other files.** The calculator picks the names of the aplets it sends,
  and a file of that name was replaced whatever it was. Now only the
  calculator's own files are replaced (its directory files, files with
  a 38G or 39G header, and files it sent in this session). Sending an
  aplet whose name another file in the folder has now fails on the
  calculator, the folder's file stays, and the transfers list says to
  rename that file to receive the aplet. The desktop
  app no longer serves your home folder itself: choose or make a folder
  inside it.
- **saturnus tx's desktop app keeps read-only files and skips odd
  entries.** Putting a file over a read-only one is refused instead of
  replacing it, a pipe or device of that name is refused instead of
  hanging the transfer, and a file with a very long name no longer
  fails to save.
- **Kermit and XModem give up on a stuck peer.** A peer that repeats
  its previous Kermit packet over and over now runs out of retries
  instead of holding the transfer open for ever, and an XModem receive
  over a line that never stops sending garbage ends after its retries
  instead of waiting for a quiet line that never comes.
- **Release installers come with checksums.** A release's desktop
  installers have `saturnus-app-SHA256SUMS` and
  `saturnus-tx-SHA256SUMS` beside them.
- `satx-core` built for wasm32 no longer offers the blocking API
  (`Calculator`, `Session`, `XmodemSession`, `MemoryTransport`,
  `transport::drain`), which panicked there; `Machine` is the face on
  that target.
- **`saturnus run --serial` stays off the serial line while the control
  API writes memory.** A `/v1/memory` write talks Kermit to the
  calculator over its own serial port; the bridge to your terminal
  program also read and fed that port meanwhile, so its client could
  swallow the server's packets or slip bytes in between. Now the bridge
  waits until the write is done; what the client sends meanwhile waits
  in the socket.
- **A state that does not load leaves the keys alone.** A failing
  `loadState` let go of every key held or queued before it found the
  state bad; now it changes nothing.
- **`typeKeys` takes at most 4096 keys**, as typed text does; a longer
  list is refused with a message that says so.
- **saturnus tx no longer hangs when the emulator ends the server.**
  With tx connected to the emulator's 48SX, 48GX or 49G, ATTN in the
  emulator ended the calculator's Kermit server behind tx's back: tx's
  next read showed "Reading HOME… (1 more waiting)" for minutes (every
  read waited out its Kermit retries) and then an empty list. Now the
  emulator tells tx when ATTN is pressed on a calculator tx serves, tx
  checks the server before its next operation and starts it again
  itself, and the read goes on (a second or two). An operation on an
  emulated calculator that hears nothing for 15 seconds is stopped and
  the server started again; a read then runs once more, while a put,
  rename, purge or new directory is never sent twice: tx reads the
  directory again and asks you to check it. A calculator you are using
  in the emulator (a command line open, a program running) is left
  alone: the list says to run SERVER there or to reconnect, and Refresh
  tries again. Calculators on a cable keep their Kermit timeouts.
- **"Set the clock" lands on the second.** On the models set by keys
  (38G, 39G, 40G, 27S, 17B, 17BII, 19BII) the time keyed was pushed
  ahead by a fixed guess per model of how long the key presses take. The
  guess was too long once keys got faster, and wrong at any speed but
  1x: at Max the presses fly by, so a 27S set at Max ran about 9 seconds
  ahead. Now each set is first played on a copy of the calculator to
  measure when it takes the time and when it is done, and the time keyed
  is the one that reads right once the set is over, at the speed it runs
  at. Measured at 1x and at Max on every model set by keys and on the
  48GX (whose typed →TIME was already close): within a second of the
  computer's clock. The page sends the time to the millisecond.
- **The 39G and 40G no longer drop a repeated key.** Typing 1133 gave
  13: their ROM takes a key pressed again within about 95 ms of its
  release as the same press. Queued presses of the same key now wait
  150 ms on those two (this also kept the clock from being set right
  when the time had a doubled digit).
- **The emulator and saturnus tx switch back and forth.** The emulator's
  "Transfer files: saturnus tx" (and the palette's "Open saturnus tx")
  now opens saturnus tx with the running calculator already connected in
  its left pane, when tx can use it: a 48SX, 48GX or 49G whose ROM the
  emulator keeps. The two pages open each other in a tab of their own:
  a second click brings that tab forward instead of loading the page
  again or opening another tab, and still applies the request (connect
  the calculator in tx, show the model in the emulator). Models without
  a serial port keep the plain link. Not in the desktop app, where the
  emulator and saturnus tx are separate apps.
- **Held keys on the Lewis models (42S, 27S, 17B, 17BII, 28S, 19BII).** A
  key held down is now a held key for the ROM: the 27S shows MEM and SHOW
  while their key is down, the 42S previews the function and shows NULL
  after about a second. Before, the emulated chip's keyboard scan raised
  a new keyboard interrupt about every 15 ms while the ROM scanned a
  held key, and the calculator acted only once the key was released.
  The fix is in the chip, so it covers every Lewis model; it is traced on
  the 42S and tested on the 42S and 27S. The other models spent extra
  time in their keyboard handler the same way; typed input finishes a
  little sooner on them.
- **The HP 19BII.** The financial clamshell runs in the browser, the
  desktop app and on the command line (`--model 19bii`), on the 28S's two
  chips with the 19BII's keyboard and 8 KB of RAM. It asks for a
  language after a memory loss, adds 2 + 3 to 5.00, keeps time, sets off
  its appointment alarms, and its self-test passes ("OK-19B II"). The
  drawn skin shows the open calculator: the letter keys under a
  reference card on the left, the display and the number keys on the
  right, side by side on a wide screen and stacked on a phone. It is
  measured on two published photographs, its labels from the owner's
  manual; there is no HP logo. Letters typed on the computer keyboard go
  to the letter keys. "Set the clock" works on it. There is no download,
  and the 19BII cannot read its own ROM out, so saturnus cannot get the
  ROM for you: choose a file you have (`rom fetch` says so). saturnus tx
  does not offer it: it has no serial port, only the infrared printer.

## 0.4.0 (2026-10-13)

- **Breaking changes in the library crates** (0.x: the minor version
  carries them; rebuild against 0.4):
  - `saturnus-core`: `Lcd::pixels` is `Vec<Vec<bool>>` (rows as wide as
    the model's display, `Lcd::width`) instead of `Vec<[bool;
    LCD_WIDTH]>`; `Model` has four more variants (`Hp27s`, `Hp17bii`,
    `Hp17b`, `Hp28s`, so `Model::ALL` has 11) and `Key` the 27S's, 17B's
    and 28S's keys (`Key::ALL` has 122); `Key::in_mask` returns `u16`
    (the 28S's 12 IN bits); `Annunciators` gains the field `suspended`
    (`list` returns 11 entries); `HardwareProfile::lewis` is
    `Option<LewisBoard>` instead of `bool`; `Hardware` gains
    `lewis_slave`. New: `STATE_FORMAT` (the state format version,
    unchanged at 2).
  - `saturnus-host`: `skins::skin` returns `Option<&Skin>` (every model has
    one today; `None` keeps a model without one out of `hosted_models`); `pack_bits`, `is_prompt` and
    `is_memory_clear` take rows as `&[Vec<bool>]`.
  - `satx-core` keeps its API (the charset items and `StackReply` /
    `parse_stack` are now re-exports from `saturnus-objects`, a new
    dependency) and gains `Machine::set_emulated_link`.
- **CI flakes fixed**: the saturnng oracle checks that the calculator's
  Kermit server answers before it bridges the serial port, and starts
  again (slower) when it does not.
- **The HP 28S in the browser and the desktop app.** Choose the ROM you
  read out of your own 28S and it runs with a drawn skin of the open
  clamshell: the letter keyboard (with its reference card of object
  types) on the left, the display and the calculator keys on the right,
  the hinge between them. On a wide screen the halves stand side by
  side as on the desk; on a phone, or any screen taller than wide, they
  are stacked, the display half on top and the letter keys below, as
  wide as the screen (scroll down to the letters). The display is the
  28S's 137 by 32 dots with its seven annunciators. Letters typed on the
  computer keyboard go straight to the letter keys (lowercase through
  LC), and `#`, `{`, `[`, `(` and `=` to theirs. States save and load as
  on the other models. The skin is measured on published photographs of
  the open calculator, its labels from the owner's manual; there is no
  HP logo. The landing page lists it with the other models whose ROM
  you read out yourself. saturnus tx does not offer it: the 28S has no
  serial port, only the infrared printer.
- **The 27S, 17BII and 17B look like themselves.** Their drawn skins
  were the 42S's case recoloured; now the case, the key grid, the
  display surround, the bezel and the taller LCD glass are measured on
  square-on photographs of a 27S and a 17BII, and the 27S's and
  17BII's colours re-read from them: the 27S's lighter band behind the
  menu keys, the 17BII's champagne surround and taupe bezel, its gold
  frame down the sides and along the bottom, cream ON and ENTER, the
  model numbers in heavy italics; the 17B's colours come from a
  photograph of a 17B. The landing page lists the three, with the 42S,
  under "read the ROM out of your own calculator".
- **Set the clock.** The emulator's controls have a "Set the clock"
  button (and a command palette action) for every model with a clock:
  the 48SX, 48GX, 49G, 38G, 39G, 40G, 27S, 17BII and 17B (the 42S and
  28S have none). It sets the calculator to this computer's date and time with
  the calculator's own commands and menus, typed or pressed, keeping the
  48's and 49's stack and the 38G's and 39G's history as they were; a
  calculator that is busy, off or has a command line open is refused. A
  checkbox, "Set the clock on every start" (off by default), does it
  after every start and every state loaded. The desktop app has both.
- **The HP 28S, on the command line for now**: `saturnus run --model
  28s` boots a 128 KB ROM you read out of your own 28S (none was ever
  published; `saturnus rom fetch` says so), shows its 137 by 32 display
  (`--screen` text and PNG), takes its 72 keys (the letter keys are
  `lettera` to `letterz`, the menu keys `a` to `f`), and saves and
  restores state. It has no serial port.
- The self-tests of the 42S, 27S, 17B, 17BII and 28S pass their ROM
  check: the Lewis chip's CRC is now its own (x^16 + x^14 + x^13 + x^11
  + 1, most significant bit first) instead of the 48's. The same CRC
  tells which byte order a ROM image is in, so images without the
  copyright text (the 28S's) load in either order.
- The screen a host gets is as wide as the model's display: `Lcd`
  carries its width (`Lcd::width`, rows are `Vec<bool>`), 131 on every
  model so far and 137 on the 28S. The annunciators gain `suspended`
  (the 28S's halted-program circle).
- **saturnus tx: see what is happening.** A click on a variable opens
  its preview at once with "Reading P from the 48SX…", the bytes so far
  of the size the listing gave, a bar, and on a slow cable how long it
  takes ("Slow over the cable at 9600 baud: about 5 s."). The row being
  read, and both rows of a copy, show a thin bar under the name, and the
  pane's status line is larger. Before, only a small "Reading…" under
  the list said anything.
- **saturnus tx: "Show the cable".** A panel under the panes lists every
  packet on every link as it goes: the time, the pane, → to the
  calculator or ← from it, the Kermit packet type and sequence number,
  the length, what it is in plain words ("send-init", "data, 85 bytes
  (412 of 1,106 bytes)", "nak: send 3 again") and the payload as text
  and hex; XModem blocks, acks and the start and end bytes the same way.
  Packets sent again, NAKs, errors and bad checks are red. Green on
  black in both themes, with Pause, Clear and Copy log. It works the
  same for a real cable, an emulated calculator, the desktop app and the
  serving screen of the 38G, 39G and 40G; it keeps the last 3,000 lines
  and draws only while it is open.
- **saturnus tx: "Open in the emulator"** in the head of a pane that
  shows the emulator's own calculator: the emulator opens in a new tab
  on that calculator, which saturnus tx goes on using. The emulator
  reads `?model=<model>` once and removes it.
- **saturnus tx: "Files in this browser".** Where no folder can be
  picked (Firefox, Safari), the right pane's place was called "This
  page's files", which sent people looking in Downloads. It is now
  "Files in this browser", "Not on your disk. Use ⋯ → Download to save a
  file.", and the first copy there says so again.
- **saturnus tx: programs and expressions in files show their text.** A
  file from a 48SX or 48GX (its `HPHP48-x` header names the ROM
  revision: A to J the 48SX, K to R the 48GX) is decoded with that
  model's command names, read from the ROM of an emulated calculator of
  the same model in either pane, or from a ROM the emulator keeps on
  this site. Before, a folder's preview of every program or algebraic
  (a 48SX's `'SIN(X)'` among them) said it had no text form. Without
  such a ROM the preview says which one it needs; 49G files still need
  the calculator.
- **saturnus tx: the graphics screen goes where a variable goes.** Its
  preview has the variable preview's "Copy to the other pane" button:
  PICT.hp into the folder on the other side (the usual Replace
  question, the queue, the folder listed again), or a variable on the
  other calculator under a name you give (PICT itself is the
  calculator's graphics screen; the 48 stores a variable sent as PICT
  as `PICT.1`). With nothing on the other side it is a download, as
  before.
- **Three more calculators: the HP 27S, 17BII and 17B**, on the 42S's
  board. Each boots from a ROM you read out of your own calculator (none
  was ever published; `saturnus rom fetch` and the web page say so), in
  the browser, the desktop app, the command line (`--model 27s`, `17bii`,
  `17b`) and the MCP tools, with its own drawn skin (labels from the
  owner's manuals, colours from published photographs), saved states and
  its annunciators. The 17B and 17BII take the 96 KB international ROM
  (the language ROM at #20000) as well as the 64 KB one. None has a
  serial port: saturnus tx does not offer them. On these models `=`,
  `(`, `)` and `%` on the computer keyboard press those keys and Enter
  presses INPUT.
- Pioneer ROM images (42S, 27S, 17B, 17BII) are taken in either byte
  order they come in: in address order, or as dump files that store the
  ROM in 256 units last first. A 64 KB image is named by the model's
  self-test text inside it; one without it is offered for the user to
  choose.
- The script key name `exit` is the EXIT key of the 27S, 17BII and 17B;
  on every other model it still presses ON.
- **saturnus tx's emulated calculator is ready about three times sooner**
  (the 48GX from the emulator, connected and listed: 10.8 s before,
  about 3 s now) and copies much faster (a 16 KB string: about two
  minutes before, a few seconds now): it runs at full speed while it
  transfers (the emulator's own speed setting otherwise). The fast
  transfer still runs at the calculator's own speed.
- **A calculator is no longer left waiting in "Awaiting Server Cmd."**
  saturnus tx first asks the calculator whether it is a server already
  and only types SERVER when it is not (typing into a running server
  failed with "could not bring the keyboard to AlphaLocked"); the server
  is ended whenever saturnus tx disconnects or its tab closes, and a
  calculator saved while it served comes back at its stack.
- **One live calculator per model, used by the emulator and saturnus tx
  at once**: the emulated 48SX, 48GX or 49G that saturnus tx starts from
  a kept ROM is the emulator's own calculator, running. What you typed
  in the emulator is listed in saturnus tx at once, and what you copy
  there shows up in the emulator's memory and on its screen as it
  happens; nothing is handed over, and closing either page leaves the
  other one running. Two emulator tabs on one model show the same
  calculator too. While saturnus tx is connected, the emulator's own
  memory writes say so ("saturnus tx is connected to this calculator.
  Disconnect it there first."). Both pages must come from the same
  version ("Reload the page" otherwise); a calculator saved by a newer
  version asks for a reload instead of starting empty. A ROM file chosen
  in saturnus tx still starts an empty calculator that is not kept. A
  browser without SharedWorker (Samsung Internet) runs the emulator on
  its own and saturnus tx says it cannot share the calculator there.
- `satx-core` takes the HP character set and the stack-reply parser from
  `saturnus-objects` (a new dependency) instead of a copy of its own; its
  API is unchanged. `saturnus-objects`' `charset` gains `named_chars`,
  `to_trigraphs` and a public `trigraph_at`; satx-core's `Machine` gains
  `set_emulated_link` for an emulator driven in its own emulated time.

## 0.3.0 (2026-10-12)

- **saturnus tx as a desktop app** for macOS, Windows and Linux
  (`saturnus-tx` installers beside the emulator's, the Homebrew cask
  `saturnus-tx`): the transfer page with native serial ports in every
  system (no Chrome needed; the port list names the USB adapter and
  remembers the last one) and the computer's files in the right pane,
  opening at the home folder ("Open a folder…" jumps anywhere). The
  protocol and the emulated calculator run in the page as in the
  browser; downloads go through a save dialog. The Linux packages name
  the `dialout` group.
- **saturnus tx serves a folder to a 38G, 39G or 40G**: these calculators
  start every transfer themselves, so the page plays the "disk drive"
  they send aplets to and get them from ("Serve a folder to a 38G, 39G
  or 40G"): a folder, a cable or an emulated 38G, 39G or 40G (its
  display and keys shown), a waiting screen that says what to press,
  the transfers as they happen, and Stop. The directory files the
  calculator asks for are made from the folder, so a folder of aplets
  from anywhere works without "Initialize directory?". Binary aplets go
  to the 39G and 40G by wire too (RECV, "HP39/40 (Wire)"; tested on the
  emulator only). "Transfer Failed" is explained where it can be.
  `kermit-proto` gains a Kermit server (`Server`, the calculator as
  client) and `satx-core`'s `Model` knows the 38G and the 39G/40G.
- **saturnus tx: fast transfer (XModem) on the 48GX and 49G**: "Fast
  transfer to the other pane (XModem)…" on a variable's menu, "Fast
  transfer a file to it (XModem)…" in the calculator's "⋯" and "Fast
  transfer to the calculator (XModem)…" on a folder's `.hp` file. The
  page ends server mode (a 49G in algebraic mode switched to RPN), shows
  what to type (`'NAME' XRECV` or `'NAME' XSEND`, then ENTER), waits up
  to three minutes, and then offers to reconnect once `SERVER` runs again
  (the 49G back in algebraic mode, the transfer setting the user had
  kept). 1k blocks and HP's CRC on the 49G, 128-byte blocks and checksum
  on the 48GX; an emulated calculator can have the command typed for it.
  A name in use is refused before the server ends (the calculators do
  not overwrite by XModem). Tested on the emulated 48GX and 49G.
- **saturnus tx: the directory tree keeps its scroll position.** In
  Safari and the desktop app a click on a folder, opening one or a
  listing arriving no longer jumps the tree to the top, nor a sort the
  list; the arrow keys scroll the tree only as far as the focused row
  needs, and an opening folder shows "…" while it is read.
- **The emulator and saturnus tx link each other**: saturnus tx's header
  has an Emulator link and the emulator's controls panel a "Transfer
  files: saturnus tx" link (and a palette command, "Open saturnus tx");
  on both pages the saturnus brand goes to the landing page. Not in the
  desktop app.
- **The installed pages never cache a half-deployed build**: the service
  worker checks every file's SHA-256 (written by `web/site.sh`) before it
  caches a new version, and fails the install on any mismatch, so the
  browser keeps the old version and tries again later. A transfer page
  whose modules and wasm are from different versions now says "This
  page's files are from different versions. Reload the page." instead
  of `No request "pict"`; "Could not get the graphics screen" and
  "Could not download X as text" replace "was not got"; the right
  pane's start card says that the browser does not open the home
  folder, Desktop or Downloads themselves. The web tests' browsers download into their
  temporary profiles, not ~/Downloads.
- **saturnus tx: folders only in the right pane.** The left pane offers
  calculators only (on the cable or emulated); the right pane a folder on
  the computer (or the page's own files) or a calculator, so two
  calculators still copy to each other. The "Change" menu and the start
  cards say so.
- **saturnus tx has two panes**: each shows a calculator (on a cable or
  emulated) or a folder on the computer (picked in Chrome and Edge, its
  permission asked when it is chosen and again on "Allow" the next
  visit; elsewhere the page's own files), the calculator left and a
  folder right; stacked with a switch on a phone. Copy by dragging rows
  to the other pane, F5 or "Copy to the other pane", and drop files and
  folders from the file manager; a calculator directory becomes a folder
  of `.hp` files (or one file), a folder a directory. Between two
  calculators the copy goes through saturnus-tx's plan, its warnings
  (the other family, what has no text form, a directory in the way)
  shown before anything is sent. Rename (F2), purge or delete (Delete)
  and new directory on both sides; "Replace X?" before any name in use
  and the count of what a directory holds before it goes: nothing is
  replaced or removed without a question. Backup with the memory check,
  into the folder as `48GX-backup-2026-10-11-1432.hp`, "Copy everything
  to a folder" as the way without free memory; restore after "Replace
  everything on the calculator?", then the restart said and "Reconnect".
  The graphics screen (PICT) in the calculator's "⋯". A queue under the
  panes: one operation per place at a time, the rest waiting, visible
  and cancellable, the progress in bytes.
- **saturnus tx, the transfer page** (`/saturnus/transfer/`, `web/tx.html`):
  a calculator on a serial cable (Chrome and Edge, Web Serial) or one
  emulated in the page, as one pane with the directory tree, the list
  (name, type, size, checksum) and a preview (programs as the
  calculator's text, strings and data as text, GROBs as pictures). The
  connect dialog says per model how to start the server; the page finds
  the speed and parity by itself (settings for a fixed one), tells the
  model, and gets variables as `.hp` downloads or as text, and puts
  files chosen or dropped: binary and `%%HP:` text as they are, anything
  else as a string after asking, a name in use after "Replace X?".
  Browsers without Web Serial say so and still have the emulated
  calculator (a 48SX, 48GX or 49G from the ROMs the emulator keeps on the
  site, read only, or a ROM file). The protocol runs in its own Worker,
  so a hidden tab does not slow a transfer. The landing page links it.
- **crates/saturnus-tx-web**: the transfer page's wasm bindings
  (`web/tx-build.sh` into `web/tx/pkg`); not published.
- **The icon sprite is one file**, `web/shared/icons.svg`, fetched once
  by both pages (`loadIcons`); the emulator looks the same.
- **The device tree and list** (`<device-tree>`, `<device-list>`) are
  shared components over a `Device` interface (`web/shared/device.js`).
- **The site** (`web/site.sh`) builds `transfer/` beside `emulator/`, with
  its own manifest, service worker and build hash; `web/site.sh --list
  transfer` lists its files. CI's `wasm-tx` job builds both wasm packages
  and runs the transfer tests; `just tx-e2e DIR` runs the page against
  the emulated 48SX, 48GX and 49G.
- **The front-end protocol gives the page the serial port**
  (`web/protocol.md`, "The serial port"): `serialOpen`, `serialWrite`
  (*bytes*) and `serialClose`, and the `serial` event with what the
  calculator sent, on the Worker and the native hosts. The writes to the
  user memory (hidden Kermit transactions) are refused while the page
  holds the port, and the port cannot be taken while one runs. For the
  transfer page's emulated calculator.
- **satx-core gets a sans-I/O face for the browser**:
  - `Machine`, a sans-I/O face for every calculator operation (`Op`,
    `Reply`, `Progress`): fed bytes, the caller's time and link errors, it
    hands out bytes to write, progress events and results. It never
    blocks, reads a clock or touches a port, so it runs where bytes arrive
    by callback (a browser with Web Serial).
  - A `native` feature (default) for the serial port and TCP transports,
    and an opt-in `saturnus` feature for the in-process emulator
    (`saturnus://[MODEL@]ROM`). Without default features satx-core builds
    for `wasm32-unknown-unknown` and pulls in neither `serialport` nor
    saturnus; satx turns both on, so its binaries open `saturnus://`
    addresses as before.
  - A `time` module (`Instant`, `Duration`; `web_time` on wasm32) and a
    README with the embedder API.
  - `Session`, `Calculator` and `XmodemSession` are thin blocking loops
    over the same protocol code as `Machine`; their API and behaviour are
    unchanged. A link error ends the current transaction only; the next
    one tries the transport again, as before. `TcpTransport` and
    `SerialTransport` need `native`; without it `transport::open` refuses
    serial and TCP addresses with `Error::Address`.
  - `Error::Serial` holds a `SerialError` (the `serialport::Error` is
    `SerialError::inner`) instead of the `serialport::Error` itself, and
    exists in every build, so `native` stays additive: a match on `Error`
    compiles whichever crate turns `native` on. Its text is unchanged.
  - CI and `just wasm`: `cargo check` of satx-core for wasm32 and its
    clippy, both without default features.
- **No zooming in fullscreen on a phone**: a pinch beside the keys no
  longer enlarges and crops the calculator, a double tap no longer
  zooms, and a zoom made before fullscreen is undone on entering it
  (`web/nozoom.js`). Leaving fullscreen lets the page zoom again.
- **Ending the emulated calculator's server is reliable**: an idle
  Kermit server sends one NAK and then stays silent, so saturnus-host
  no longer waits for NAKs after ON; it asks with an I packet and ends a
  server that answers with `G F`, trying twice before it gives up
  ("the server could not be ended").

## 0.2.0 (2026-10-11)

- **Renames, with no compatibility for the old names.** The core library
  is now the crate `saturnus-core` (`use saturnus_core::...`), and the
  command-line tool is the crate `saturnus`: `cargo install saturnus`
  installs the `saturnus` command. On Linux the CLI's .deb and .rpm are
  the package `saturnus`, and the desktop app's are `saturnus-app`.
- **satx joins the project**: the transfer tool for real calculators
  (Kermit and XModem over a serial cable), with its protocol crates
  `kermit-proto` and `xmodem-proto` and its library `satx-core`, now
  lives in this repository (`crates/satx-cli`, the `satx` command).
- **One release, two command-line tools**: the tag `v0.2.0` releases
  both `saturnus` and `satx`: archives for each platform (satx's with
  shell completions, and for Intel Macs too), a .deb and an .rpm of each
  (packages `saturnus` and `satx`), Homebrew (`brew install
  ractive/tap/saturnus`, `ractive/tap/satx`) and Scoop. Each has its own
  checksums file on the release, `saturnus-SHA256SUMS` and
  `satx-SHA256SUMS` (0.1.0 had `SHA256SUMS`). On crates.io the nine
  crates `saturnus-core`, `kermit-proto`, `saturnus-objects`,
  `saturnus-host`, `saturnus-drive`, `saturnus`, `xmodem-proto`,
  `satx-core` and `satx` are all at 0.2.0: `cargo install saturnus`,
  `cargo install satx`.
- **Screen to a variable… and Screen to stack**: beside Copy screen and
  Save screen (the panel, the command palette, the display's menu), the
  display goes onto the calculator as a graphic (GROB, 131 × 64): the
  same pixels the calculator's LCD→ gives, without typing anything. A
  variable is named in the memory view's name field, in the current
  directory (a taken name asks before it is replaced); the stack gets it
  on level 1. 48SX, 48GX and 49G; elsewhere the buttons are off and say
  why. Also `saturnus ctl screen --to-var NAME` and `--to-stack`, and
  the protocol's `storeScreen`.
- **Saved states work the same in the browser and the desktop app**:
  Save state keeps one state per model at one click (in the browser, or
  in the app's data folder) and says which save it replaced; Load state
  asks first, naming the save's date and time. A "⋯" beside them saves
  the state to a `.sat` file and loads one, in both; the file also
  loads in `saturnus run --load`. A state of another model, or a file
  that is not a state, is refused in plain words. The app's earlier
  `.state` files still load.
- **The CLIs' macOS binaries are signed and notarised** with a
  Developer ID certificate, through release-workflows v0.2.4 (now
  v0.3.1).
- **The site**: <https://ractive.ch/saturnus/> is a landing page (what
  saturnus is, the seven calculators, what you can do, where to get it,
  satx coming soon, the knowledge base; `web/landing/`), and the emulator
  lives at <https://ractive.ch/saturnus/emulator/>, unchanged inside.
  Kept ROMs and states stay where they were. A small service worker at
  `/saturnus/sw.js` retires the one the old page registered (it would
  have kept serving the old emulator at `/saturnus/` from its cache):
  it deletes the old caches, unregisters and reloads; it is removed on
  2027-01-15. The emulator's storage names are listed in one module,
  `web/storage-names.js`, so no other page of the site may take them.
  Install the web app again from the new address.
- **The logo takes the model's colours**: the headers' and the case's planet and ring come from the running (else the chosen) model's skin, its shift keys mostly; the plain logo, now flat without the highlight, stays for no model, the favicon and the icons.
- **A short tour of the page**: "Show me around" (in Search and in
  About) rings one element at a time with a sentence or two beside it,
  Back, Next and Skip tour, and a count; Esc ends it. Three chapters,
  each also on its own in Search: Getting started (the panel, the ROMs
  and where to download them, Search, the keyboard shortcuts), The
  calculator (keys, paste, shift-click, Edit, screen images), and The
  memory view while a 48SX, 48GX or 49G runs. The tour only shows: it
  opens the panel and the memory view and closes them again, and never
  presses a key or writes to the calculator. On a first visit a quiet
  line offers it once; × dismisses it for good. On a phone the words are
  a sheet at the bottom.
- **Larger headings in the side panel** (Model, ROM, Speed, Display,
  Screen images, Theme).
- **The memory view, tidied** (UX audit, round 2):
  - Rename, New directory, Copy to and Move to put Cancel first and their
    action last, as the default button, like the dialogs.
  - A stack level has Edit and a "⋯" (Copy text), and a right-click,
    Shift+F10 or the Menu key on it opens the same menu, as on a variable.
  - The Flags tab says which setting a group of flags holds ("Now:
    Rectangular", "Now: Radians"), and the word size and digit count
    read as help, not as notes on the manuals. The plain texts and the
    settings come from the hardware wiki through `scripts/flags-json.py`.
  - On a model without a memory view (the 42S, the 38G, 39G and 40G) the
    view closes and its buttons go; the 48SX, 48GX and 49G bring them back.
  - Where the view takes the calculator's place (a phone, a window under
    1000 px), the page opens on the calculator.
  - Messages no longer give how long a change took ("Copied P to HOME ›
    D."); the first change that makes IOPAR in HOME says why it appeared.
  - With no calculator running, the view offers Choose ROM… as the
    display does.

- **One question before what cannot be undone**: Purge, Replace (Copy to,
  Move to), Remove ROM, Remove ROMs and Start fresh ask in the same
  small dialog, Cancel first, the action named on a button in the error
  colour; on a phone it is a sheet at the bottom.
- **The ROM table's rows act like the memory view**: a button that acts
  at once (Choose…, Change…, or Download… in the app) and a "⋯" for the
  rest (Choose a file…, Download again…, Remove…), lined up, so every
  row keeps one height. Remove… asks first and removes one model's ROM;
  a model running from it stops. "Forget ROMs…" is now "Remove ROMs…".
- **Graphics (GROBs) as pictures in the memory view**: a variable or a
  stack level holding one shows the picture, sharp at a whole scale in
  the LCD's colours, with its size ("Graphic · 131×64 · 1107.5 bytes")
  and its nibbles folded below; **Copy image** and **Save as image…**
  give it as a PNG four times its size in the Screen images look, and
  the Stack tab shows a thumbnail beside "Graphic 131 × 64". Objects read
  from the calculator carry the picture as `graphic` (width, height,
  rows).
- **Theme: System, Light or Dark**: a choice in the panel (and the
  command palette) that fixes the page's colours, or lets them follow
  the device as before; kept, applied before the page shows, and
  followed by the desktop app's title bar.
- **Buttons that cannot act are easier to read**, in both themes: their
  text is grey at about 4:1 instead of faded to under 3:1.
- **The memory view no longer jumps on a write**: a one-line status row
  is always there, with a hint for the tab, then "Setting flag -14…",
  then what came of it, which goes back to the hint after a few
  seconds (an error stays until the next click or key).
- **A file the 49G refuses as a circular reference** (`test.txt` holding
  `test`) is explained in plain words; the desktop app's ROM download
  question has a button that opens the file's hpcalc.org page.
- **An Edit button that is always there** (over the calculator, and in
  the phone's top bar): it edits what Cmd/Ctrl+E edits, says what in its
  tooltip, and says why when there is nothing to edit.
- **One small toolbar over the calculator**: Edit, Search and the memory
  view as icon buttons; Search's ⌘K shows on hover and in the palette.
- **The command line as a .deb and an .rpm** (Linux x86_64) on the
  releases page, `saturnus-v0.2.0-x86_64-linux.deb` and `.rpm`: the
  package `saturnus`, installing `/usr/bin/saturnus` next to the
  desktop app's package `saturnus-app`. The binary is statically linked
  (musl), so any glibc will do.
- **Cmd/Ctrl+E follows the keys**: with the memory view in use it edits
  its selection; after a click on the calculator or a key typed to it,
  the calculator's command line or stack level 1. A click on the
  calculator gives it the keys back, and while the memory view has them
  its indicator offers "Give back (Esc)".
- **Ctrl+click works in Firefox on macOS**, which sends it as a
  right-click without a pointer press; the shift glow is fainter and
  closer to the labels.
- **Plainer page texts**: the stage button is Search, the memory view's
  tab Reference; the palette offers "Change the ROM…" after the
  calculator's actions while it runs; greyed-out buttons say why; models
  are listed 48SX, 48GX, 49G, 38G, 39G, 40G, 42S.
- **Quick clicks are no longer lost**: a key pressed soon after another
  waits for the ROM as long as that model's ROM may stay busy after a
  key (850 ms on the 48SX, 600 on the 48GX, 550 on the 49G, 1100 on the
  38G; 300 as before on the 39G, 40G and 42S). The 48SX dropped a key in
  that time, so two quick Ctrl+clicks on √x could give √x instead of x².
- **Clearer help, messages and docs**: plainer wording in the CLI's help
  and errors, the desktop app's dialogs and messages, and the READMEs.
- **Memory view actions**: each preview has one main button (Edit, Open
  or Make current) and a "⋯" menu with the rest; right-click, Shift+F10,
  F2 and Delete work on rows and tree nodes. HOME and the directory shown
  in the tree get the same actions, Make current included. "Store file"
  and "New directory" are one "New" menu.
- **The divider between the directory tree and the list can be
  dragged**, and its width is remembered.
- **Shift-click**: with a mouse, Ctrl+click on a key is its left-shifted
  function and Option/Alt+click its right-shifted one (one-shift models:
  their shift); the shift is pressed only if it is not on when the key's
  turn comes. Holding Ctrl or Option/Alt lights the labels it reaches.
- **Screen images**: copy the calculator's display to the clipboard as a
  PNG, or save it as a file, annunciators included, at 4× with hard
  pixel edges; in the LCD's colours or black on white (a choice in the
  panel). Copy screen and Save screen in the panel, in the command
  palette and on keys (Alt+Shift+C, Alt+Shift+S), and a menu on the
  display (right-click, or a long press on a phone). Where a browser
  cannot copy images, the image is saved instead.
- **About names the release and the build**: "saturnus 0.1.0, build
  3f2a…" on the site (the service worker's build), "desktop app" in the
  app, so a deployment can be checked.
- **The no-ROM message fits every display**: on small displays (the
  42S's strip, a phone on its side) it gets smaller print, then its
  first sentence, then "No ROM" beside the button; a tap or click on it
  shows the whole message.
- **The 49G's memory writes work in algebraic mode**, the mode it starts
  in: storing a file, fetching, renaming, purging, creating a directory,
  making one current and saving the editor's text no longer ask for RPN
  mode first. The write switches to RPN for its own steps and back to
  algebraic mode afterwards, also when it fails or is stopped; the stack
  and the screen are as they were. This removes 0.1.0's known limit "On
  the 49G, writes other than flags need RPN mode (flag -95 clear)".
- **A write stopped halfway leaves the calculator at its stack**: a line
  typed in part is cancelled, and a server that kept running (the 49G's
  goes on serving when ON ends a transaction) is ended with ON again.
- **Copy to… and Move to…** in the memory view's menus copy or move a
  variable or a directory into another directory, on the calculator
  itself. A move removes the original only after the copy is checked. A
  taken name asks first. Also `saturnus ctl cp` and `ctl mv`.
- **A double-click edits**: on a variable in the memory view, or on a
  stack level, it opens the editor, as Edit does.

- **A first boot lands on an empty stack**: the page and the desktop app
  answer the 48SX's, 48GX's and 49G's "Try To Recover Memory?" NO by
  themselves (and dismiss the 49G's "Memory Clear"), so typing and the
  memory view work at once.
- **Plainer messages**: the palette says "The calculator is not ready
  for typing…" instead of an internal error; status messages are short
  sentences, an outcome goes after six seconds and an error with the
  next click or key; no browser error text for fullscreen.
- **Forget ROMs… asks first.**
- **The offer to keep a ROM on the device** waits until the calculator
  is idle and sits in the panel under the ROM, not over the keys.
- **Search runs the action you name**: "save state", "start fresh" or
  "copy screen" and Enter run the action instead of typing the words
  into the calculator; the text to type comes after the actions.
- **Search finds Edit and Remove the ROM…**; an action that cannot run
  now is listed greyed with the reason, and Enter on it says why.
  Remove asks the ROM table's question.
- **A quieter Search list**: before you type, the screen images show
  once (their black-on-white twins come with a search), with no kind
  badges; descriptions are plain ("Copy the display as a picture") and
  name no keys on a phone.
- **The 49G's algebraic-mode notice** shows in the search only, not
  in the editor, in plain words.
- **Off buttons change their form**: in both themes a button that
  cannot act loses its fill and shadow and gets a very light border,
  its label grey but readable; the same for primary and icon buttons,
  toolbar tools, segments and menu items.
- **Off buttons look off**: the Edit icon is greyed when it cannot act,
  and a tap on it says why under it (phones show no tooltips). Shorter
  reasons: "Nothing to edit yet: the stack is empty."
- **One name per thing**: Search (not "Command palette") on phones and
  in the shortcuts dialog; "Copy screen" and "Save screen…" in the
  display's menu, with their keys; "Typing goes here" and "Back to the
  calculator (Esc)" in the memory view; "Other commands" in the
  reference tree; About names "Remove ROMs…" and "the author's" 48SX.
- **What came of an action shows where you look**: "State saved",
  "Loaded the state saved …", "ROM removed", a fullscreen refusal and
  the memory view's results while it is closed show in a small toast at
  the top of the calculator, with the panel hidden and on a phone too.
  It goes after four seconds; an error stays until you click it or its
  ×. The panel's bottom line now names only what runs ("HP 48SX ·
  sxrom-j").
- **Removing the running model's ROM says the calculator stops.**
- **Shorter ROM help**: the hints under the ROM table are a sentence or
  two; "Kept in this browser" shows only once a ROM is; a phone is told
  to choose the file, not to drop it; the app's hint says a downloaded
  ROM is kept in its data folder.

## 0.1.0 (2026-10-09)

The first public release.

- **Seven calculators**: HP 48SX, 48GX, 49G, 38G, 39G, 40G and 42S,
  emulated from the Saturn CPU up (bus and memory-mapped modules,
  display, keyboard, timers, serial port, card ports, the 49G's flash).
  The 48SX, 48GX and 49G match the saturnng emulator's screens pixel for
  pixel in the differential scenarios and run at real-hardware speed
  within a few percent on the HP Museum summation benchmark.
- **`saturnus` command line** (`cargo install saturnus-cli`, archives,
  Homebrew, Scoop): run a ROM headless with key scripts, screen dumps
  (text or PNG) and saved states; serve the serial port for Kermit
  clients and an HTTP + JSON control API on 127.0.0.1 with `saturnus
  ctl` to drive it; a built-in command reference with examples run on
  the emulator (`saturnus ref`); a disassembler; `saturnus rom fetch` for
  the ROM images hpcalc.org offers for emulators, checked by size and
  SHA-256.
- **Web page** (<https://ractive.ch/saturnus/>): the core in
  WebAssembly with drawn calculator skins (lit cases and raised keys;
  the 39G and 40G in the colours of an HP 39g+), saved states, and ROMs
  kept in the browser. Nothing is uploaded. An empty ROM slot links to
  the hpcalc.org page of its image. The page can be installed on a
  phone (Add to Home Screen) and works offline after the first visit;
  when a new version is out while it is in use, it offers a Reload.
  After a ROM is kept,
  the page asks once whether the browser may store it permanently.
  Every view fits a phone screen. Fullscreen on a phone fills the screen
  with the display and keys (a search icon and a swipe down on the
  display open the palette); with a mouse it shows the whole calculator.
- **The calculator keeps its state** across reloads in the page and
  restarts of the app: it is saved a few seconds after the last change
  and when the page is hidden. "Start fresh" in the palette cold-boots
  with an empty memory.
- **Memory view** (48SX, 48GX, 49G): the calculator's variables,
  directories, stack and flags, read live from RAM. It also writes,
  through the calculator's own Kermit server, out of sight: store a file
  (button, or drop it on the view or a directory), save a variable as a
  file, rename, purge, make a directory current, create a new directory,
  set and clear flags. The stack and the screen are left as they were,
  and so is the current directory unless the write changes it. The same writes in the CLI: `saturnus ctl
  store`, `fetch`, `rename`, `purge`, `mkdir`, `cd`, `flag` and `POST
  /v1/memory`.
- **Object editor** in the palette (48SX, 48GX, 49G): edit a variable, a
  stack level or the command line being typed ("Edit line") as RPL text
  with highlighting, bracket matching, indentation and completion.
  Cmd/Ctrl+S saves and closes the editor; the calculator compiles the
  text, so a syntax error is its own message and nothing in the text
  runs. Cmd/Ctrl+E opens the editor on the selected variable or stack
  level 1. CLI: `saturnus ctl text`.
- **Typing into the command line** (48SX, 48GX, 49G): text becomes key
  presses, from a paste in the page and app, the command palette
  (Cmd/Ctrl+K: commands by name with their stack effects, the app's
  actions), `saturnus ctl type [--run|--replace]` and `POST /v1/type`;
  `ctl cmdline` reads the line being edited.
- **Keyboard shortcuts** dialog (Alt+K, the panel or the palette): ON,
  α, both shifts and the app's actions can be bound to other keys; the
  bindings follow the physical key, so they work with any keyboard
  layout. The side panel and the memory and commands layer can be
  resized. The Commands tab groups the ROM's menus under the manuals'
  categories.
- A file dropped on the calculator that is not a ROM is reported, with
  a pointer to the memory view.
- **Desktop app** for macOS (Apple silicon), Windows and Linux: the same
  page with the core linked natively, ROMs remembered by path. An empty
  ROM slot has a Download button that fetches the hpcalc.org image,
  checks it and boots it (not the 42S).
- **Libraries** on crates.io: the core `saturnus` (no dependencies,
  builds for `wasm32`), `saturnus-objects` (RPL objects, user memory read
  from RAM), `saturnus-host` (the front ends' shared host code: one
  protocol engine for the page and the app, skins, typing, Kermit
  transfers), `saturnus-drive` (key scripts, idle waits, screen dumps,
  ROM downloads).

No ROM is included. Clean-room: written from public documentation and
observed behaviour, not from other emulators' source code; parts were
generated by AI systems under human supervision (`AI_NOTICE`).
