/**
 * Turns speech into text with the speech recognition of the browser. It starts only when the visitor asks for it.
 * The types are written here because TypeScript does not know this part of the web yet.
 */
interface Result {
  readonly isFinal: boolean;
  readonly 0: { readonly transcript: string };
}
interface ResultEvent extends Event {
  readonly resultIndex: number;
  readonly results: ArrayLike<Result>;
}
interface Recognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: ResultEvent) => void) | null;
  onerror: ((event: Event & { error: string }) => void) | null;
  onspeechstart: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}

type Maker = new () => Recognition;
const maker = (): Maker | undefined => {
  if (typeof window === "undefined") return undefined;
  const { SpeechRecognition, webkitSpeechRecognition } = window as unknown as Record<string, Maker | undefined>;
  return SpeechRecognition ?? webkitSpeechRecognition;
};

export const canListen = () => !!maker();
const agent = () => (typeof navigator === "undefined" ? "" : navigator.userAgent);
export const isPhone = () => /Android|iPhone|iPad/i.test(agent());

/** Who receives the sound. We name the company when we know it. */
export function listenerName(): string {
  if (/Edg\//.test(agent())) return "Microsoft";
  if (/Chrome\//.test(agent())) return "Google";
  return /Safari\//.test(agent()) ? "Apple" : "the maker of your browser";
}

export type Trouble = "blocked" | "no-microphone" | "offline";
export const TROUBLE: Record<Trouble, string> = {
  blocked: "The browser blocked the microphone. You can allow it next to the address of this page, or just type.",
  "no-microphone": "I cannot find a microphone. Please type your answer.",
  offline: "The speech service of your browser did not answer. Your words so far are safe. Please type the rest, or try again.",
};

export interface Heard {
  /** Words that will not change any more. */
  onFinal: (text: string, ms: number) => void;
  /** Words that the browser is still thinking about. */
  onGuess: (text: string) => void;
  onStop: (trouble: Trouble | null) => void;
}

/** A pause longer than this is thinking, not speaking, so it does not count for the pace. */
const PAUSE_MS = 2500;

export class Listener {
  private recognition: Recognition | null = null;
  private spokenMs = 0;
  private heardAt = 0;

  constructor(private readonly tell: Heard) {}

  start(accent: string) {
    const Maker = maker();
    if (!Maker || this.recognition) return;
    const recognition = new Maker();
    // Android repeats the whole sentence with every new word when it listens without a break. There we start again after each sentence.
    const phone = /Android/i.test(agent());
    recognition.lang = accent;
    recognition.continuous = !phone;
    recognition.interimResults = true;
    let trouble: Trouble | null = null;
    recognition.onspeechstart = () => void (this.heardAt = performance.now());
    recognition.onresult = ({ results, resultIndex }) => {
      const now = performance.now();
      const passed = now - this.heardAt;
      if (this.heardAt && passed < PAUSE_MS) this.spokenMs += passed;
      this.heardAt = now;
      let guess = "";
      for (let i = phone ? results.length - 1 : resultIndex; i < results.length; i++) {
        const text = results[i][0].transcript.trim();
        if (!results[i].isFinal) guess = `${guess} ${text}`.trim();
        else if (text) {
          this.tell.onFinal(text, this.spokenMs);
          this.spokenMs = 0;
        }
      }
      this.tell.onGuess(guess);
    };
    recognition.onerror = ({ error }) => {
      if (error === "not-allowed" || error === "service-not-allowed") trouble = "blocked";
      else if (error === "audio-capture") trouble = "no-microphone";
      else if (error === "network" || error === "language-not-supported") trouble = "offline";
    };
    recognition.onend = () => {
      if (this.recognition !== recognition) return;
      // The browser stops by itself after a silence. As long as the visitor wants to speak, we start again.
      if (!trouble) {
        try {
          return recognition.start();
        } catch {
          // It did not want to. Treat it as stopped.
        }
      }
      this.recognition = null;
      this.tell.onStop(trouble);
    };
    this.recognition = recognition;
    this.heardAt = 0;
    recognition.start();
  }

  /** Words that are still a guess are kept by the caller, so nothing is lost. */
  stop() {
    const { recognition } = this;
    this.recognition = null;
    recognition?.abort();
  }
}
