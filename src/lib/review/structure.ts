import { findNumbers } from "./speech";
import { sentencesOf } from "./text";
import type { PartCheck, QuestionKind, Said } from "./types";

/** Which parts a good answer has, and the words that usually announce them. */
interface Part {
  label: string;
  hint: string;
  find: (text: string) => Said | null;
}

type Window = readonly [from: number, to: number];

/** The first match inside a part of the answer. The window goes from 0 (start) to 1 (end). */
const cue =
  (pattern: RegExp, [start, end]: Window = [0, 1]) =>
  (text: string): Said | null => {
    // A window may cut a word in half, so match in the whole text and check the place.
    const match = [...text.matchAll(new RegExp(pattern.source, "gi"))].find(({ index }) => index >= text.length * start && index <= text.length * end);
    return match ? { from: match.index, to: match.index + match[0].length, text: match[0] } : null;
  };

const either =
  (...finders: ((text: string) => Said | null)[]) =>
  (text: string) => {
    for (const find of finders) {
      const said = find(text);
      if (said) return said;
    }
    return null;
  };

const WARM_UP = /^\W*(?:um+|uh+|so,?\s+(?:basically|yeah|um)|basically|okay|ok|well|hmm+|that(?:'s| is) an? (?:very |really )?(?:good|great|nice|interesting|difficult|tough) question|good question|thank you for|first of all i (?:would|want)|as i (?:said|told)|i do ?n[o']t (?:really )?know|not sure|no idea|let me think|can you repeat)\b/i;

/** An answer opens well when it starts with the answer: no "well, that is a good question", no long run-up. */
function opensDirectly(text: string): Said | null {
  const first = sentencesOf(text)[0];
  if (!first || WARM_UP.test(text)) return null;
  const said = text.slice(first.from, first.to);
  return /\s/.test(said) ? { from: first.from, to: first.to, text: said } : null;
}

const EXAMPLE = /\b(?:for example|for instance|such as|an example|e\.g\.|imagine|let'?s say|suppose|think of|in my (?:\w+ )?(?:project|internship|job|team|college|company|class|work|app|role)|at my (?:\w+ )?(?:job|company|college|internship)|when i (?:was|worked|built|made|did|used|joined|had)|i (?:once|recently) \w+|last (?:year|month|week|semester|summer))\b/i;
const DID = "decided|made|built|talked|spoke|called|wrote|asked|set|split|fixed|started|checked|explained|suggested|organi[sz]ed|created|tested|learned|learnt|helped|shared|moved|changed|planned|listed|showed|sat|took|broke|found|met|offered|proposed|prepared|divided|reached|worked|told|went|kept|used|gave|led|read|studied|practi[sc]ed|scheduled|contacted|cleaned|designed|documented|listened|agreed|apologi[sz]ed|admitted|cut|ran|added|removed|automated|trained|taught|convinced|arranged|tracked|measured|compared|reviewed|drew|put|picked|chose|did|ordered|let|sent|repeated|printed|bought|won|completed|finished|scored|improved|reduced|handled|sold|looked|tried|solved|saw|got";

const PARTS: Record<QuestionKind, readonly Part[]> = {
  story: [
    {
      label: "Situation",
      hint: "Say where and when it happened, in one or two sentences.",
      find: cue(/\b(?:when|while|during|before|after|once|one (?:day|evening|morning|night|week)|last (?:year|month|week|semester|summer)|on (?:a|the|my) \w+|(?:in|at) (?:my|our|the) \w+|there (?:was|were)|we (?:had|were)|our \w+|in 20\d\d|(?:\d+|two|three|a few) (?:years|months|weeks) ago|i was (?:working|leading|part|in|the|new)|(?:a|the|my|one) (?:\w+ )?(?:client|customer|colleague|teammate|classmate|friend|senior|junior|manager|owner|teacher|professor|team|member|volunteer|supplier|user|project))\b/i, [0, 0.6]),
    },
    {
      label: "Your task",
      hint: "Say what you had to do yourself, and by when.",
      find: cue(/\b(?:(?:i|we) (?:had|needed|wanted|have) to|(?:i|we) needed|had to|needed to|my (?:job|task|role|part|goal|responsibility|aim) (?:was|is)|i was (?:responsible|asked|given|supposed|in charge)|asked (?:me|us)|told (?:me|us)|wanted (?:me|us|to)|the (?:goal|aim|problem|question|deadline|risk|challenge|danger) (?:was|is)|was due|only (?:\w+ )?(?:days|hours|weeks)|(?:in|within|had|have) (?:\d+|one|two|three|four|five|six|ten) (?:days?|hours?|weeks?|months?)|supposed to|promised|depended on|expected|it was my)\b/i),
    },
    { label: "What you did", hint: "Use “I” and strong verbs: I called, I wrote, I split the work.", find: cue(new RegExp(`\\bi (?:then |also |first |quickly |finally |personally |only |just )?(?:${DID})\\b`, "i")) },
    {
      label: "Result",
      hint: "End with what changed: a number, a date, or what people said.",
      find: cue(/\b(?:as a result|in the end|finally|the result|resulted|which led|led to|reduced|increased|improved|saved|finished|completed|delivered|submitted|won|passed|on time|before the deadline|it worked|worked well|i (?:have )?learned|i learnt|taught me|since then|from then|now|today|after that|later|the (?:same|next) (?:day|week|month|year|time)|the (?:client|customer) (?:stayed|signed|came|agreed|thanked)|got (?:the|an|a)|went (?:live|down|up|from)|dropped|fell from|grew|happy|thanked|launched|solved|succeeded|agreed|stayed|came back|nobody|no longer|still use[sd]?|we (?:still|got|shipped|sold|kept|lost)|instead of)\b/i, [0.4, 1]),
    },
  ],
  talk: [
    { label: "A direct answer first", hint: "Answer the question in your first sentence. Explain after that.", find: opensDirectly },
    {
      label: "Proof or a reason",
      hint: "Back it up: one real thing you did, a number, or the reason why.",
      find: either(cue(EXAMPLE), cue(new RegExp(`\\bi (?:have |also |already )?(?:${DID})\\b`, "i")), (text) => findNumbers(text)[0] ?? null, cue(/\b(?:because|since|that is why|that's why|the reason)\b/i)),
    },
    {
      label: "A clear ending",
      hint: "End with what it means for this job, or with what you do next.",
      find: cue(/\b(?:this (?:role|job|position|company|team|internship|opportunity|kind of|work)|your (?:company|team|product|customers|organi[sz]ation|users|work|clients|offer|side)|the (?:role|job|position|team|company|offer|job description)|here|join(?:ing)?|(?:help|with|for|from|to) you|you (?:need|are looking|want|build|make|work|get|can)|contribute|job|work|team|today|now|next|since then|that is why|that's why|so i|so that|i would (?:like|love)|i want|i look forward|i am ready|i'm ready|learned|learnt|better)\b/i, [0.5, 1]),
    },
  ],
  explain: [
    { label: "The main idea first", hint: "Start with one sentence that answers the question. Details come after.", find: opensDirectly },
    { label: "A reason", hint: "Say why it works that way: “because”, “so that”, “which means”.", find: cue(/\b(?:because|so that|since|therefore|which means|that means|this means|that way|the reason|so (?!basically|yeah|um|okay|like)\w+|to (?:avoid|prevent|keep|make sure|save|protect)|in order to|due to|otherwise|that is (?:why|how|where)|that's (?:why|how)|as a result|or (?:i|we|it|you) )\b/i) },
    {
      label: "An example",
      hint: "Add one small example from a project or from daily life.",
      find: either(cue(EXAMPLE), cue(/\b(?:like (?:a|an|the|when|in|https?|“|"|[a-z]+ (?:and|or))|say (?:you|we|i|a|the|there)|take (?:a|an|the)|if (?:you|we|i|a|an|the|two|one|they|it|my|someone|nobody|people)|when (?:i|you|we|a|someone)|one (?:student|customer|person|user|order|client))\b/i), (text) => findNumbers(text)[0] ?? null, cue(/“[^”]{3,}”|"[^"]{3,}"/)),
    },
    {
      label: "Limits or a comparison",
      hint: "Say when it does not fit, or what you would use instead.",
      find: cue(/\b(?:but|however|whereas|while|instead|on the other hand|the downside|the drawback|disadvantage|trade-?offs?|depends|unlike|except|than|compared|slower|faster|better|best|worse|more|less|the (?:cost|price|danger|risk|catch)|costs?|careful|sometimes|usually|although|even if|unless|rather|never|the problem|too (?:many|much|long|short|slow|large|small|late|early)|not (?:always|good|useful|ideal|every|only|a)|only (?:when|if|works|for|one|the|in))\b/i),
    },
  ],
};

export function checkParts(text: string, kind: QuestionKind): PartCheck[] {
  return PARTS[kind].map(({ label, hint, find }) => ({ label, hint, said: find(text) }));
}

export const hasExample = (text: string) => EXAMPLE.test(text);
