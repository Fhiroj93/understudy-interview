# Understudy

A stage for practising job interviews. Pick a part, the curtain opens, and you answer out loud or by typing. After that you get notes on what you said.

| Light | Dark |
| --- | --- |
| ![Understudy in the light theme: a theatre stage with a velvet curtain, and the words "Tonight the part of Software engineer is played by you" painted on the cloth](docs/light.png) | ![The same stage with the house lights down](docs/dark.png) |

**Try it:** https://understudy-interview.vercel.app (free, no account, works without an API key)

## What it does

- **12 roles, 4 levels, 199 questions.** HR questions, technical questions and job knowledge, from fresher to senior. Every question has a model answer, the points an interviewer listens for, and the mistake that people often make.
- **12 coding problems** in JavaScript and Python with 107 tests, hints and explained solutions. The code runs in your browser with a time limit, so an endless loop does not freeze the page.
- **Mock interview.** The bulbs around the stage are the clock. The interviewer can be kind, neutral or tough, and a tough one always asks one more thing. The notes come at the end.
- **Practice.** No clock, a whispered line when you are stuck, and notes after every answer.
- **Speak or type.** Questions can be read aloud. In Chrome, Edge and Safari the browser turns your voice into text.
- **Notes on how you speak.** Five scores: what you said, structure, clear words, pace and sounding sure. Your own words are shown with the good parts, the filler words and the unsure ones marked.
- **Weak topics.** Your browser remembers what you missed, over all rehearsals, and one button practises exactly that.
- **With your own API key** (Google Gemini, OpenAI, Anthropic or any compatible server) the interviewer asks follow-up questions about what you said, you get a second opinion on your answers, and you can be asked about your own résumé.

## How it works

Everything runs in the browser. There is no server code.

1. `src/lib/session/plan.ts` picks the questions for your role, level and time, and takes the ones you have not seen first.
2. `src/lib/review` reads the answer with simple rules. It looks for the points of the question with word lists that know "indexes", "indexing" and "O of n", counts filler words and unsure words, and checks if the answer starts directly and ends clearly.
3. `public/runner` holds two web workers, one for JavaScript and one for Python ([Pyodide](https://pyodide.org)). Each has its own security header that blocks the network. The page stops a worker when a test takes too long.
4. `src/lib/motion` moves the curtain. Every half is a row of hanging strands that pull on each other, drawn on a canvas in four flat colours. The big words are painted on the cloth, so they move with it.
5. `src/lib/coach` talks to the AI. Your answer is sent as data and never as an instruction. A quote that is not in your answer is thrown away, and a number that you did not say becomes a blank.

The scores are estimates. The rules hear if you mention something. They cannot know if it is true, so you can tick a point yourself when you said it in other words.

## Privacy

Your answers stay in your browser. There are no cookies and no analytics.

Speech is the one exception that you should know: the browser itself turns sound into text, and Chrome sends the sound to Google for that. The page says so before the microphone is used, and you can always type. If you connect an AI, your browser talks straight to that provider. The key lives in the open tab only. The details are on the [privacy page](https://understudy-interview.vercel.app/privacy).

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/Fhiroj93/understudy-interview.git
cd understudy-interview
corepack enable        # makes pnpm available
pnpm install
pnpm dev               # open http://localhost:3000
```

There are no environment variables to set. Before you send a change, run `pnpm check` (lint, types, unit tests, build). The browser tests run with `pnpm build` and then `pnpm e2e`.

## Put up your own copy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Fhiroj93/understudy-interview)

The name, the links and the address are in `src/config/site.ts`.

## Where things are

```
public/runner           the two workers that run code
src/app                 pages, colours, fonts, social image
src/components/house    the stage: programme, questions, code, bulbs
src/components/review   notes, scores and the page with all reviews
src/components/coach    the AI window and the second opinion
src/data/questions      the questions, one file for each subject
src/data/problems       the coding problems with tests and solutions
src/lib/review          the rules that read an answer
src/lib/session         what happens in a rehearsal, and what is saved
src/lib/motion          the cloth and the painter
src/lib/voice           reading aloud and listening
src/lib/coach           what the AI is asked, and the checks on its answers
src/lib/ai              talks to the AI providers, with your key
tests                   unit tests
e2e                     browser tests
```

## Good first contributions

- **A question you were asked in a real interview.** Add it to a file in `src/data/questions`: the question, a model answer, three to six points and the words people use for them. `pnpm test` checks that the model answer covers its own points.
- **A point that was not heard.** If you said it and the notes missed it, add your words to the list of that point.
- **A mistake in an answer.** Please open an issue with a source. A wrong answer key is worse than no question.
- Anything from the [roadmap](ROADMAP.md).

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to send a change.

## Licence and author

[MIT](LICENSE). The fonts are free under the [SIL Open Font License](src/app/fonts/OFL.txt).

Made by [Fhiroj Shaik](https://github.com/Fhiroj93): [free AI courses](https://learn-with-fhiroj-courses.netlify.app/), [YouTube](https://www.youtube.com/@lwf_123f), [Instagram](https://www.instagram.com/learn.with.fhiroj/), [email](mailto:fhirojshaik231@gmail.com).
