/**
 * Turns an answer into words we can compare. People say "indexes", "indexing" and "an index", and speech
 * recognition writes "O of n". All of these should count, so both the answer and our word lists go
 * through the same functions.
 */
export interface Word {
  text: string;
  stem: string;
  from: number;
  to: number;
}

/** "O(n log n)", "O of n log n" and "big O of n squared" are one word to us. */
const COMPLEXITY = /\b(?:big[\s-]*)?o\s*(?:of\s+|\(\s*)(1|one|n\s*log\s*n|log\s*n|n\s*(?:\^\s*2|²|\*\*\s*2|squared?)|n\s*[*x]\s*m|n\s*\+\s*m|v\s*\+\s*e|v\s*plus\s*e|n)(?![\p{L}\p{N}])\s*\)?/giu;
const WORD = /[\p{L}\p{N}]+(?:['’]\p{L}+)?[+#]*/gu;

function complexity(raw: string): string {
  const inside = raw
    .toLowerCase()
    .replace(/^.*?o\s*(?:of\s+|\(\s*)/, "")
    .replace(/[)\s]/g, "")
    .replace("one", "1")
    .replace(/\^2|²|\*\*2|squared?/, "2")
    .replace("plus", "+")
    .replace("x", "*");
  return `o(${inside})`;
}

const VOWEL = /[aeiouy]/;
const undouble = (word: string) => (/([bdfgmnprt])\1$/.test(word) ? word.slice(0, -1) : word);

/** A small stemmer. It only has to be the same on both sides, it does not have to be a real word. */
export function stem(raw: string): string {
  let word = raw.toLowerCase().replace(/['’]/g, "");
  if (word.length < 4 || /\d/.test(word)) return word;
  if (/^us(?:ed|es|ing)$/.test(word)) return "use";
  if (/ie[sd]$/.test(word) && word.length > 4) word = `${word.slice(0, -3)}y`;
  else if (/(?:ss|x|ch|sh|zz)es$/.test(word)) word = word.slice(0, -2);
  else if (/[^sui]s$/.test(word)) word = word.slice(0, -1);
  if (/ly$/.test(word) && word.length > 6) word = word.slice(0, -2);
  if (/eed$/.test(word) && word.length > 5) return word.slice(0, -1);
  if (/ing$/.test(word) && word.length > 5 && VOWEL.test(word.slice(0, -3))) word = undouble(word.slice(0, -3));
  else if (/ed$/.test(word) && word.length > 4 && VOWEL.test(word.slice(0, -2))) word = undouble(word.slice(0, -2));
  if (word.length > 4) word = word.replace(/our$/, "or").replace(/i[sz]ations?$/, "iz");
  if (word.length > 3 && /[^aeiou]e$/.test(word)) word = word.slice(0, -1);
  if (word.length > 5) word = word.replace(/is$/, "iz");
  return word;
}

export function wordsOf(text: string): Word[] {
  const words: Word[] = [];
  const taken: [number, number][] = [];
  for (const match of text.matchAll(COMPLEXITY)) {
    const to = match.index + match[0].trimEnd().length;
    words.push({ text: match[0].trimEnd(), stem: complexity(match[0]), from: match.index, to });
    taken.push([match.index, to]);
  }
  for (const match of text.matchAll(WORD)) {
    const from = match.index;
    if (taken.some(([start, end]) => from >= start && from < end)) continue;
    words.push({ text: match[0], stem: stem(match[0]), from, to: from + match[0].length });
  }
  return words.sort((a, b) => a.from - b.from);
}

/** How many other words may stand between two words of a phrase: "last item in, first item out". */
const LOOSE = 2;

/** Finds a phrase and returns the first and last word of it. */
export function findPhrase(words: readonly Word[], phrase: readonly string[], start = 0, loose = LOOSE): [number, number] | null {
  for (let first = start; first < words.length; first++) {
    if (words[first].stem !== phrase[0]) continue;
    let at = first;
    let found = 1;
    while (found < phrase.length) {
      let next = -1;
      for (let step = 1; step <= loose + 1 && at + step < words.length; step++) {
        if (words[at + step].stem === phrase[found]) {
          next = at + step;
          break;
        }
      }
      if (next === -1) break;
      at = next;
      found++;
    }
    if (found === phrase.length) return [first, at];
  }
  return null;
}

/** A sentence that people write is rarely longer. Speech recognition gives us runs of a hundred words without a full stop. */
const LONG_SENTENCE = 30;
const JOINS = /^(?:and|so|but|then|because|after|when)$/i;

/** Splits an answer into sentences. Only very long runs are cut, best where a comma meets a joining word. */
export function sentencesOf(text: string): { from: number; to: number }[] {
  const pieces: { from: number; to: number }[] = [];
  for (const match of text.matchAll(/(?:[^.!?\n]|[.!?](?=[^\s.!?]))+[.!?]*/g)) {
    const words = [...match[0].matchAll(/\S+/g)];
    let start = 0;
    const cut = (end: number) => {
      const from = match.index + words[start].index;
      const last = words[end - 1];
      pieces.push({ from, to: match.index + last.index + last[0].length });
      start = end;
    };
    for (let i = 1; words.length > LONG_SENTENCE && i < words.length - 4; i++) {
      const long = i - start;
      const enough = /[,;:]$/.test(words[i - 1][0]) ? 10 : 16;
      if ((long >= enough && JOINS.test(words[i][0])) || long >= LONG_SENTENCE) cut(i);
    }
    if (start < words.length) cut(words.length);
  }
  return pieces;
}
