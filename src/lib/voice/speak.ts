/** Reads a question aloud with a voice of this browser. Nothing is sent to us. Some voices are made online by the browser's maker. */

export interface Spoken {
  /** The place in the text that is being read, for lighting up the words. */
  onWord: (at: number) => void;
  onEnd: () => void;
}

export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** English voices, those on this device first. The list may arrive late, so ask again on "voiceschanged". */
export function voices(accent: string): SpeechSynthesisVoice[] {
  if (!canSpeak()) return [];
  const rank = (voice: SpeechSynthesisVoice) => (voice.lang.replace("_", "-") === accent ? 0 : 2) + (voice.localService ? 0 : 1);
  return speechSynthesis
    .getVoices()
    .filter((voice) => /^en\b/i.test(voice.lang))
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
}

export function onVoices(listener: () => void): () => void {
  if (!canSpeak()) return () => {};
  speechSynthesis.addEventListener("voiceschanged", listener);
  return () => speechSynthesis.removeEventListener("voiceschanged", listener);
}

let turn = 0;

export function speak(text: string, { voice, speed, accent }: { voice: string | null; speed: number; accent: string }, { onWord, onEnd }: Spoken) {
  if (!canSpeak()) return onEnd();
  const mine = ++turn;
  speechSynthesis.cancel();
  const words = new SpeechSynthesisUtterance(text);
  const all = voices(accent);
  words.voice = all.find((item) => item.voiceURI === voice) ?? all[0] ?? null;
  words.lang = words.voice?.lang ?? accent;
  words.rate = speed;
  const end = () => mine === turn && onEnd();
  words.onboundary = (event) => mine === turn && onWord(event.charIndex);
  words.onend = end;
  words.onerror = end;
  speechSynthesis.speak(words);
}

export function hush() {
  turn++;
  if (canSpeak()) speechSynthesis.cancel();
}
