// The service worker (web/pwa/sw.js) against a fake worker global: a
// new build takes over only when the page asking is the only one open,
// it claims pages only on the first install, it deletes only its own
// scope's older caches (other deployments on the origin keep theirs), and
// it caches a build only when every file's SHA-256 matches FILES.
// The real thing in a browser: kb iteration 22's Outcome.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const SOURCE = readFileSync(new URL("../pwa/sw.js", import.meta.url), "utf8");

const sha256 = (text) => createHash("sha256").update(text).digest("hex");

/** sw.js run as `site.sh` ships it, under /saturnus/, with fake caches and clients; `served` maps a URL to the body the server sends (else a 404), `files` is FILES. */
function worker({ cacheNames = [], windows = [], served = {}, files = [["index.html", sha256("page")]], putFails = null, failures = {} } = {}) {
  const listeners = {};
  const log = [];
  const names = new Set(cacheNames);
  const self = {
    location: { href: "https://example.org/saturnus/sw.js" },
    addEventListener: (type, fn) => { listeners[type] = fn; },
    skipWaiting: async () => { log.push("skipWaiting"); },
    clients: {
      // As for a waiting worker: it controls no page, so only includeUncontrolled lists any.
      matchAll: async (opts) => { assert.equal(opts?.type, "window"); return opts.includeUncontrolled ? windows : []; },
      claim: async () => { log.push("claim"); },
    },
  };
  const stored = new Map();
  const caches = {
    keys: async () => [...names],
    has: async (n) => names.has(n),
    delete: async (n) => { log.push(`delete ${n}`); return names.delete(n); },
    open: async (n) => {
      names.add(n);
      return {
        put: async (url, res) => {
          if (url === putFails) throw new Error("QuotaExceededError");
          stored.set(url, { body: await res.text(), type: res.headers.get("content-type") });
        },
      };
    },
  };
  const fetched = [];
  let open = 0;
  const flight = { most: 0 };
  // `failures[url]`: what the first tries of that URL get, in order (a status, or "drop" for a network error).
  const left = Object.fromEntries(Object.entries(failures).map(([u, f]) => [u, [...f]]));
  const fetch = async (req) => {
    fetched.push([req.url, req.cache]);
    open += 1;
    flight.most = Math.max(flight.most, open);
    await new Promise((r) => setImmediate(r));
    open -= 1;
    const fail = left[req.url]?.shift();
    if (fail === "drop") throw new TypeError("NetworkError when attempting to fetch resource.");
    if (fail) return new Response("busy", { status: fail });
    return req.url in served ? new Response(served[req.url], { headers: { "content-type": "text/plain" } }) : new Response("not here", { status: 404 });
  };
  vm.runInNewContext(`const BUILD = "b2"; const FILES = ${JSON.stringify(files)};\n${SOURCE}`, { self, caches, URL, Request, Response, fetch, crypto: globalThis.crypto, setTimeout: (fn) => setImmediate(fn) });
  /** Fire `type` with `data`; resolves once its waitUntil work is done. */
  const fire = async (type, extra = {}) => {
    let work = Promise.resolve();
    listeners[type]({ ...extra, waitUntil: (p) => { work = p; } });
    await work;
  };
  return { fire, log, names, stored, fetched, flight };
}

const page = (id, url = "https://example.org/saturnus/") => {
  const got = [];
  return { id, url, got, postMessage: (m) => got.push(JSON.parse(JSON.stringify(m))) };
};

test("a page alone gets the new build; with others open it is told to wait", async () => {
  const a = page("a");
  const alone = worker({ windows: [a] });
  await alone.fire("message", { data: { type: "skip" }, source: a });
  assert.deepEqual(alone.log, ["skipWaiting"]);
  assert.deepEqual(a.got, []);

  const b = page("b");
  const c = page("c");
  const busy = worker({ windows: [b, c] });
  await busy.fire("message", { data: { type: "skip" }, source: c });
  assert.deepEqual(busy.log, [], "tab b keeps its build");
  assert.deepEqual(c.got, [{ type: "others" }]);

  // Pages of the origin outside the scope (the landing page, the docs) hold no build.
  const d = page("d", "https://example.org/saturnus/#/calculator/48sx");
  const outside = worker({ windows: [d, page("e", "https://example.org/"), page("f", "https://example.org/saturnus-docs/")] });
  await outside.fire("message", { data: { type: "skip" }, source: d });
  assert.deepEqual(outside.log, ["skipWaiting"]);
  assert.deepEqual(d.got, []);
});

test("the first install claims the open pages; an update claims none", async () => {
  const first = worker({ cacheNames: ["saturnus:/saturnus/:b2"] });
  await first.fire("activate");
  assert.deepEqual(first.log, ["claim"]);

  const update = worker({ cacheNames: ["saturnus:/saturnus/:b1", "saturnus:/saturnus/:b2"] });
  await update.fire("activate");
  assert.deepEqual(update.log, ["delete saturnus:/saturnus/:b1"]);
});

test("only this scope's older caches go; other deployments on the origin keep theirs", async () => {
  const w = worker({ cacheNames: ["saturnus:/saturnus/:b1", "saturnus:/saturnus/:b2", "saturnus:/preview/:b9", "saturnus:/saturnus/x/:b1", "other"] });
  await w.fire("activate");
  assert.deepEqual([...w.names].sort(), ["other", "saturnus:/preview/:b9", "saturnus:/saturnus/:b2", "saturnus:/saturnus/x/:b1"]);
});

test("install caches every file when each one's SHA-256 matches, fetched past the HTTP cache", async () => {
  const base = "https://example.org/saturnus/";
  const w = worker({
    files: [["index.html", sha256("page")], ["pkg/a.wasm", sha256("wasm")]],
    served: { [`${base}index.html`]: "page", [`${base}pkg/a.wasm`]: "wasm" },
  });
  await w.fire("install");
  assert.deepEqual([...w.names], ["saturnus:/saturnus/:b2"]);
  assert.deepEqual(Object.fromEntries(w.stored), { [`${base}index.html`]: { body: "page", type: "text/plain" }, [`${base}pkg/a.wasm`]: { body: "wasm", type: "text/plain" } });
  assert.deepEqual(w.fetched.map(([, cache]) => cache), ["reload", "reload"]);
});

test("a file that is not this build's, or is missing, fails the install and caches nothing", async () => {
  const base = "https://example.org/saturnus/";
  // A deploy half way: the new worker, the old wasm.
  const mixed = worker({
    files: [["index.html", sha256("page")], ["pkg/a.wasm", sha256("new wasm")]],
    served: { [`${base}index.html`]: "page", [`${base}pkg/a.wasm`]: "old wasm" },
  });
  await assert.rejects(mixed.fire("install"), /pkg\/a\.wasm is not this build's/);
  assert.deepEqual([...mixed.names], [], "no cache made");
  assert.equal(mixed.stored.size, 0);

  const missing = worker({ files: [["index.html", sha256("page")], ["gone.js", sha256("x")]], served: { [`${base}index.html`]: "page" } });
  await assert.rejects(missing.fire("install"), /gone\.js: HTTP 404/);
  assert.equal(missing.stored.size, 0);
});

test("a put that fails (the quota) leaves no cache behind, but never deletes one that was there", async () => {
  const base = "https://example.org/saturnus/";
  const opts = {
    files: [["index.html", sha256("page")], ["pkg/a.wasm", sha256("wasm")]],
    served: { [`${base}index.html`]: "page", [`${base}pkg/a.wasm`]: "wasm" },
    putFails: `${base}pkg/a.wasm`,
  };
  const fresh = worker(opts);
  await assert.rejects(fresh.fire("install"), /QuotaExceededError/);
  assert.deepEqual([...fresh.names], [], "the half-filled cache is gone");
  // A new worker of the same BUILD (only the worker changed): the active one's cache stays.
  const same = worker({ ...opts, cacheNames: ["saturnus:/saturnus/:b2"] });
  await assert.rejects(same.fire("install"), /QuotaExceededError/);
  assert.deepEqual([...same.names], ["saturnus:/saturnus/:b2"]);
});

test("install fetches at most 6 files at once, and tries a dropped connection or a 5xx again", async () => {
  const base = "https://example.org/saturnus/";
  const names = Array.from({ length: 20 }, (_, i) => `f${i}.js`);
  const w = worker({
    files: names.map((f) => [f, sha256(f)]),
    served: Object.fromEntries(names.map((f) => [`${base}${f}`, f])),
    failures: { [`${base}f3.js`]: [500, "drop"], [`${base}f7.js`]: [429] },
  });
  await w.fire("install");
  assert.equal(w.stored.size, 20);
  assert.ok(w.flight.most <= 6, `at most 6 at once, not ${w.flight.most}`);
  assert.equal(w.fetched.filter(([u]) => u === `${base}f3.js`).length, 3);
  assert.equal(w.fetched.filter(([u]) => u === `${base}f7.js`).length, 2);
});

test("a 404 is not tried again; a 5xx that lasts fails after 3 more tries; the open pages hear why", async () => {
  const base = "https://example.org/saturnus/";
  const p = page("p1");
  const gone = worker({ windows: [p], files: [["gone.js", sha256("x")]] });
  await assert.rejects(gone.fire("install"), /gone\.js: HTTP 404/);
  assert.equal(gone.fetched.length, 1);
  assert.deepEqual(p.got, [{ type: "install-failed", build: "b2", error: "gone.js: HTTP 404" }]);

  const busy = worker({ files: [["a.js", sha256("a")]], served: { [`${base}a.js`]: "a" }, failures: { [`${base}a.js`]: [500, 500, 503, 500] } });
  await assert.rejects(busy.fire("install"), /a\.js: HTTP 500/);
  assert.equal(busy.fetched.length, 4);
  assert.equal(busy.stored.size, 0);
});
