/*
 * Runs JavaScript that a visitor wrote, in its own thread, which the page can stop at any time.
 * next.config.ts gives this file a security header of its own: no network and no other scripts.
 */
(() => {
  const send = self.postMessage.bind(self);
  const MOST_LINES = 30;
  const LONGEST = 400;

  // The header already blocks these. Taking them away gives a clear error instead of a silent one.
  for (const name of ["fetch", "XMLHttpRequest", "WebSocket", "WebSocketStream", "WebTransport", "EventSource", "importScripts", "Worker", "BroadcastChannel", "indexedDB", "caches", "postMessage", "close"]) {
    Object.defineProperty(self, name, { value: undefined });
  }

  const cut = (text) => (text.length > LONGEST ? `${text.slice(0, LONGEST)}…` : text);

  function show(value) {
    if (typeof value === "function") return "a function";
    if (typeof value === "bigint") return `${value}n`;
    if (value === undefined || typeof value === "number") return String(value);
    if (value instanceof Map) return cut(`Map ${show([...value])}`);
    if (value instanceof Set) return cut(`Set ${show([...value])}`);
    if (value instanceof Error) return cut(String(value));
    try {
      return cut(JSON.stringify(value));
    } catch {
      return cut(String(value));
    }
  }

  function same(a, b) {
    if (a === b) return true;
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((item, index) => same(item, b[index]));
  }

  /** The code starts on the third line of the function that wraps it. */
  function lineOf(error, code) {
    const line = Number(/answer\.js:(\d+)/.exec(error?.stack ?? "")?.[1]) - 2;
    return line >= 1 && line <= code.split("\n").length ? line : null;
  }
  const say = (error) => (error instanceof Error ? `${error.name}: ${error.message}` : `Thrown: ${show(error)}`);

  self.onmessage = ({ data: { code, entry, cases } }) => {
    let logs = [];
    const log = (...items) => {
      if (logs.length < MOST_LINES) logs.push(items.map((item) => (typeof item === "string" ? cut(item) : show(item))).join(" "));
    };
    const console = { log, info: log, warn: log, error: log, debug: log, table: log };

    let solve;
    try {
      solve = new Function("console", `${code}\n;return typeof ${entry} === "undefined" ? undefined : ${entry};\n//# sourceURL=answer.js`)(console);
    } catch (error) {
      return send({ type: "broken", message: say(error), line: lineOf(error, code) });
    }
    if (typeof solve !== "function") return send({ type: "broken", message: `There is no function called ${entry}. Please keep that name.`, line: null });

    cases.forEach(({ input, output }, index) => {
      logs = [];
      const began = performance.now();
      try {
        // A copy, because a solution may change its input.
        const got = solve(...structuredClone(input));
        const ms = performance.now() - began;
        send({ type: "case", index, ok: same(got, output), got: show(got), error: null, line: null, logs, ms });
      } catch (error) {
        send({ type: "case", index, ok: false, got: "", error: say(error), line: lineOf(error, code), logs, ms: performance.now() - began });
      }
    });
    send({ type: "done" });
  };
})();
