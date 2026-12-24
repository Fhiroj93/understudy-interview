import { ALL, EARLY, WORKING, type Question } from "../types";

export const aboutYou: readonly Question[] = [
  {
    id: "tell-me-about-yourself",
    ask: "Tell me about yourself.",
    kind: "talk",
    levels: ALL,
    points: [
      ["Who you are now, in one line", "i am a | i'm a | i am in | i'm in | i work as | i study | currently | final year | graduate | years of experience"],
      ["One or two things you have done", "built | made | project | internship | worked on | led | developed | designed | handled | organised | taught"],
      ["A result or a number that proves it", "# | used by | improved | saved | won | selected"],
      ["Why this job is the next step", "this role | this job | this position | your company | your team | next step | looking for | want to work | that is why | interests me"],
    ],
    model:
      "I am a final year computer science student from Nagpur. Over the last year I got into backend work. For our placement cell I built a small site that replaced three spreadsheets, and about 400 students used it this season. What I enjoyed most was talking to the people who used it and fixing what confused them. I am now looking for a first job where real users depend on my code, and that is why this role interests me.",
    slip: "Telling your whole life story, or reading the résumé aloud. Ninety seconds is enough: now, past, next.",
    next: "Which part of that are you most proud of, and why?",
  },
  {
    id: "walk-through-resume",
    ask: "Walk me through your résumé.",
    kind: "talk",
    levels: WORKING,
    points: [
      ["Your path in order, without every detail", "started | first job | then | after that | joined | moved | before that"],
      ["Why you made each change", "because | wanted to | so that | reason | to learn | to grow"],
      ["The work that matters most for this job", "most relevant | responsible for | main | owned | led | built | handled"],
      ["One result with a number", "#"],
      ["Where you want to go next", "next | now i | looking for | this role | this job | your team"],
    ],
    model:
      "I started as a support engineer, because I wanted to see how customers really use software. After a year I moved into testing at the same company, and I wrote the checks that caught most release problems before customers did. In my current job I own the test plan for our payments app, and we cut failed releases from four a quarter to one. Next I want to work closer to the design of the product, and your team tests from the first sketch.",
    slip: "Giving every job the same time. Two sentences for old jobs, more for the one that fits.",
    next: "What did you learn in your first job that you still use?",
  },
  {
    id: "strengths",
    ask: "What are your strengths?",
    kind: "talk",
    levels: ALL,
    points: [
      ["One or two strengths, named clearly", "strength | good at | strong at | i am able | i can | people come to me | known for"],
      ["A real example for the strength", "for example | for instance | when i | last year | in my | once | project | internship"],
      ["What came out of it", "# | result | finished | saved | improved | on time | worked | helped"],
      ["How it helps in this job", "this role | this job | your team | here | your customers | in this position | useful"],
    ],
    model:
      "My main strength is that I make messy things clear. In my internship, nobody knew which customer requests were still open. I put them in one shared list with an owner and a date, and in two weeks the number of forgotten requests went from fifteen to two. In this job I would work with several teams at once, so keeping things clear is something I can offer from the first week.",
    slip: "Listing five adjectives without a story. One strength with proof beats ten words from a poster.",
    next: "When has this strength caused you trouble?",
  },
  {
    id: "weakness",
    ask: "What is your biggest weakness?",
    kind: "talk",
    levels: ALL,
    points: [
      ["A real weakness, not a hidden compliment", "weakness | struggle | not good at | difficult for me | hard for me | i used to | i tend to | i find it hard | improve"],
      ["What it has cost you or others", "because of | missed | late | delayed | problem | once | cost | took too long | nervous"],
      ["What you do about it now", "now i | started | practise | i ask | i set | learning | course | working on | every week | habit | checklist"],
      ["What is already better", "better | improved | since then | less | first time | these days | #"],
    ],
    model:
      "I used to wait too long before asking for help. In my second project I spent three days on a problem that a teammate solved in ten minutes, and that delayed our demo. Now I have a simple rule: if I am stuck for one hour, I write down what I tried and ask. It still feels uncomfortable, but my last two projects were on time.",
    slip: "“I am a perfectionist” or “I work too hard”. Interviewers hear it every day. Also do not name a weakness that is the heart of the job.",
    next: "What would your last teammate say you should work on?",
  },
  {
    id: "final-year-project",
    ask: "Explain your final year project, or a project you know best.",
    kind: "talk",
    levels: EARLY,
    points: [
      ["The problem, and who has it", "problem | users | people | students | customers | shop | hospital | needed | wanted to | difficult to"],
      ["What you built, in one simple sentence", "built | made | created | app | website | system | model | tool | device"],
      ["Your own part of the work", "my part | i wrote | i built | i was responsible | i designed | i did | i worked on | i handled | myself"],
      ["One hard decision and why you made it", "because | decided | chose | instead of | difficult | challenge | trade | hard part"],
      ["The result, and what you would change", "result | # | next time | would change | accuracy | learned | tested | feedback | improve"],
    ],
    model:
      "Our hostel had one paper register for complaints, and nobody knew what was already fixed. We built a small website where students report a problem with a photo and the warden sees a list. I wrote the backend and the database. We chose a simple web page instead of an app, because the wardens did not want to install anything. In the test month 120 complaints came in and most were closed in three days. Next time I would show it to the wardens much earlier.",
    slip: "Starting with the list of technologies. Start with the problem. Only claim what you did yourself, because the next questions go deep.",
    next: "What was the hardest bug in this project, and how did you find it?",
  },
  {
    id: "teammates-describe-you",
    ask: "How would a teammate describe you?",
    kind: "talk",
    levels: ALL,
    points: [
      ["One or two words a teammate would really use", "would say | describe me | they call me | reliable | calm | helpful | honest | careful | friendly | organised | curious"],
      ["A moment that shows it", "for example | for instance | when | once | last | during | project | because i"],
      ["An honest second side", "also say | but | sometimes | could | less | too | quiet | impatient"],
    ],
    model:
      "I think they would say that I am calm and that I finish things. During our college fest the sound system failed an hour before the show. I made a short list, gave each person one job, and we started only ten minutes late. They might also say that I am quiet in big meetings. That is true, so I now prepare one point before each meeting and say it early.",
    slip: "Answering for yourself instead of for them. Use their words, and one true example.",
    next: "When did you last disappoint a teammate?",
  },
  {
    id: "learned-by-yourself",
    ask: "What is the last thing you taught yourself, and how did you do it?",
    kind: "talk",
    levels: ALL,
    points: [
      ["What you learned, exactly", "learned | learnt | taught myself | studied | started with"],
      ["Why you wanted it", "because | wanted to | needed | so that | curious"],
      ["How you went about it", "course | documentation | video | book | practised | every day | built | exercises | asked | tutorial | article | read | every evening | solved"],
      ["What you can do with it today", "now i can | i made | built | use it | since then | result | #"],
    ],
    model:
      "Last month I learned SQL window functions, because I kept writing long queries for simple rankings. I read one good article, then I took a table I knew and wrote ten questions about it, like “who is the top seller in each city”. I solved two every evening. Now I can write a ranking in a few lines, and I used it for our club report last week.",
    slip: "Saying “I am a quick learner” and stopping there. Show the last time it happened.",
    next: "How do you know when you have learned something well enough?",
  },
];
