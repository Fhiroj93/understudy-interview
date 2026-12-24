/*
 * Runs Python that a visitor wrote, in its own thread, which the page can stop at any time.
 * Python itself comes from Pyodide, in one fixed version. next.config.ts gives this file a security header
 * of its own that allows exactly that folder and nothing else.
 */
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
const send = self.postMessage.bind(self);

const HARNESS = `
import contextlib, io, json, time, traceback

LONGEST = 400
MOST_LINES = 30

def _plain(value):
    return [_plain(item) for item in value] if isinstance(value, (list, tuple)) else value

def _cut(text):
    return text if len(text) <= LONGEST else text[:LONGEST] + "…"

def _say(error):
    text = str(error)
    return type(error).__name__ + (": " + _cut(text) if text else "")

def _line(error):
    lines = [frame.lineno for frame in traceback.extract_tb(error.__traceback__) if frame.filename == "answer.py"]
    return lines[-1] if lines else None

def run(code, entry, cases, send):
    def tell(**message):
        send(json.dumps(message))
    space = {"__name__": "answer"}
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            exec(compile(code, "answer.py", "exec"), space)
    except SyntaxError as error:
        return tell(type="broken", message=type(error).__name__ + ": " + str(error.msg), line=error.lineno)
    except BaseException as error:
        return tell(type="broken", message=_say(error), line=_line(error))
    solve = space.get(entry)
    if not callable(solve):
        return tell(type="broken", message="There is no function called " + entry + ". Please keep that name.", line=None)
    for index, case in enumerate(json.loads(cases)):
        printed = io.StringIO()
        result = {"ok": False, "got": "", "error": None, "line": None}
        began = time.perf_counter()
        try:
            with contextlib.redirect_stdout(printed):
                got = solve(*case["input"])
            result["ms"] = (time.perf_counter() - began) * 1000
            result["ok"] = _plain(got) == case["output"]
            result["got"] = _cut(repr(got))
        except BaseException as error:
            result.update(ms=(time.perf_counter() - began) * 1000, error=_say(error), line=_line(error))
        tell(type="case", index=index, logs=[_cut(line) for line in printed.getvalue().splitlines()[:MOST_LINES]], **result)
    tell(type="done")
`;

const ready = (async () => {
  const { loadPyodide } = await import(`${PYODIDE}pyodide.mjs`);
  const python = await loadPyodide({ indexURL: PYODIDE });
  python.runPython(HARNESS);
  // From here on nothing needs the network any more.
  for (const name of ["fetch", "XMLHttpRequest", "WebSocket", "WebSocketStream", "WebTransport", "EventSource", "Worker", "BroadcastChannel", "indexedDB", "caches", "postMessage", "close"]) {
    Object.defineProperty(self, name, { value: undefined });
  }
  return python.globals.get("run");
})();

self.onmessage = async ({ data: { code, entry, cases } }) => {
  let run;
  try {
    run = await ready;
  } catch {
    send({ type: "broken", message: "Python could not be loaded. Please check your connection, or use JavaScript.", line: null });
    return;
  }
  send({ type: "ready" });
  run(code, entry, JSON.stringify(cases), (message) => send(JSON.parse(message)));
};
