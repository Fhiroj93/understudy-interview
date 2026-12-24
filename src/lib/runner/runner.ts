import type { Case, Json, Language, Problem } from "@/data/problems/types";

export interface CaseResult {
  index: number;
  ok: boolean;
  got: string;
  error: string | null;
  line: number | null;
  logs: string[];
  ms: number;
}

export interface RunState {
  phase: "idle" | "loading" | "running" | "done";
  results: CaseResult[];
  total: number;
  /** Nothing could run: a typing mistake, a missing function, or Python did not load. */
  broken: { message: string; line: number | null } | null;
  /** The test that took too long. */
  stuck: number | null;
}

type Message = { type: "ready" } | ({ type: "case" } & CaseResult) | { type: "broken"; message: string; line: number | null } | { type: "done" };

export const IDLE: RunState = { phase: "idle", results: [], total: 0, broken: null, stuck: null };

/** The longest time for one test. Python needs more, because it runs inside the browser. */
export const LIMIT_MS: Record<Language, number> = { javascript: 3000, python: 8000 };
/** Python is about 10 MB, and the first download may be slow. */
const LOADING_MS = 120_000;

export const casesOf = (problem: Problem): Case[] => [...problem.examples, ...problem.tests, ...(problem.large ? [problem.large()] : [])];
/** The last test of most problems is a long list. It finds solutions that are right but slow. */
export const isLarge = (problem: Problem, index: number) => !!problem.large && index === problem.examples.length + problem.tests.length;

/** Runs code in a worker and stops it when one test takes too long, so an endless loop never freezes the page. */
export class CodeRunner {
  private worker: Worker | null = null;
  private language: Language | null = null;
  private pythonReady = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private state = IDLE;

  constructor(private readonly onChange: (state: RunState) => void) {}

  run(language: Language, code: string, problem: Problem) {
    // JavaScript gets a fresh thread every time. Python keeps its thread, because loading it again takes seconds.
    if (language === "javascript" || this.language !== language || this.state.phase === "running") this.end();
    const cases = casesOf(problem);
    const loading = language === "python" && !this.pythonReady;
    this.set({ ...IDLE, phase: loading ? "loading" : "running", total: cases.length });
    this.language = language;
    this.worker ??= new Worker(`/runner/${language === "python" ? "python" : "js"}.js`, { type: language === "python" ? "module" : "classic" });
    this.worker.onmessage = ({ data }: MessageEvent<Message>) => this.hear(data, language);
    this.worker.onerror = (event) => {
      event.preventDefault();
      this.fail(language === "python" && !this.pythonReady ? "Python could not start in this browser. Please use JavaScript." : "The code stopped without a message. Maybe it used too much memory.");
    };
    this.wait(loading ? LOADING_MS : LIMIT_MS[language]);
    this.worker.postMessage({ code, entry: problem.entry[language], cases });
  }

  stop() {
    this.end();
    this.set(IDLE);
  }

  /** For when the page goes away. */
  end() {
    clearTimeout(this.timer);
    this.worker?.terminate();
    this.worker = null;
    this.pythonReady = false;
  }

  private hear(message: Message, language: Language) {
    if (message.type === "ready") {
      this.pythonReady = true;
      this.set({ ...this.state, phase: "running" });
    }
    if (message.type === "broken") return this.fail(message.message, message.line, !this.pythonReady);
    if (message.type === "done") {
      clearTimeout(this.timer);
      return this.set({ ...this.state, phase: "done" });
    }
    if (message.type === "case") this.set({ ...this.state, results: [...this.state.results, message] });
    this.wait(LIMIT_MS[language]);
  }

  private wait(ms: number) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const loading = this.state.phase === "loading";
      this.end();
      if (loading) this.set({ ...this.state, phase: "done", broken: { message: "Python took too long to load. Please check your connection, or use JavaScript.", line: null } });
      else this.set({ ...this.state, phase: "done", stuck: this.state.results.length });
    }, ms);
  }

  private fail(message: string, line: number | null = null, end = true) {
    clearTimeout(this.timer);
    if (end) this.end();
    this.set({ ...this.state, phase: "done", broken: { message, line } });
  }

  private set(state: RunState) {
    this.state = state;
    this.onChange(state);
  }
}

/** Values as the chosen language writes them: true and null, or True and None. */
export function show(value: Json, language: Language, most = 160): string {
  const text = write(value, language, most);
  return text.length > most ? `${text.slice(0, most)}…` : text;
}

function write(value: Json, language: Language, most: number): string {
  if (Array.isArray(value)) {
    if (value.length > 60) return `[${value.slice(0, 4).map((item) => write(item, language, most)).join(", ")}, … ${value.length.toLocaleString("en")} items]`;
    return `[${value.map((item) => write(item, language, most)).join(", ")}]`;
  }
  if (language === "python" && (value === null || typeof value === "boolean")) return value === null ? "None" : value ? "True" : "False";
  return JSON.stringify(value);
}
