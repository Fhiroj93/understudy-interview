import { ALL, LATER, WORKING, type Question } from "../types";

export const troubleStories: readonly Question[] = [
  {
    id: "time-you-failed",
    ask: "Tell me about a time you failed.",
    kind: "story",
    levels: ALL,
    points: [
      ["A real failure with your name on it", "failed | mistake | wrong | lost | missed | my fault | did not work | rejected"],
      ["What you did right after", "told | informed | apologised | fixed | called | stopped | explained | admitted | asked for help"],
      ["Why it happened, without blaming others", "because i | i did not | i assumed | i should have | i forgot | my mistake | i underestimated"],
      ["What you do differently since then", "now i | since then | next time | learned | learnt | always | checklist | changed | every time"],
    ],
    model:
      "In my internship I deleted a folder on the shared drive, because I assumed that it was old. It was the design team's archive. I told my manager in the first five minutes, and we found a backup from the night before, so we lost one day of work. It happened because I guessed instead of asking. Since then I rename things to “to delete”, tell the team, and wait a week. I have not lost a file since.",
    slip: "Choosing a failure that is really a success. They want to see how you behave when something is your fault.",
    next: "Who did you tell first, and how did that feel?",
  },
  {
    id: "under-pressure",
    ask: "Tell me about a time you worked under pressure.",
    kind: "story",
    levels: ALL,
    points: [
      ["What was at stake and how little time there was", "deadline | hours | days | only | tomorrow | exam | launch | client | urgent | #"],
      ["How you decided what comes first", "first | priority | most important | list | decided | cut | left out | postponed | focus"],
      ["How you kept people informed", "told | informed | message | update | manager | team | asked | called"],
      ["The result and what you learned", "finished | submitted | on time | result | in the end | learned | next time | since then"],
    ],
    model:
      "Two days before a client demo our main developer fell ill. I listed everything that was still open, and with the team I marked the three things the client had asked for. We left out the rest and told the client so. I sent a short update every evening. The demo ran without a problem, and the client did not miss the parts we cut. Since then I ask at the start of a project what we would cut first.",
    slip: "Being proud of not sleeping. Good planning impresses more than long nights.",
    next: "What would you have cut next, if you had lost another day?",
  },
  {
    id: "hard-problem",
    ask: "Tell me about the hardest problem you have solved.",
    kind: "story",
    levels: ALL,
    points: [
      ["The problem, so that a stranger understands it", "problem | did not work | crashed | slow | wrong | nobody knew | stuck | error"],
      ["What you tried that did not work", "first i | tried | did not help | thought | wrong | failed | several | at first"],
      ["How you found the cause", "found | noticed | cause | because | tested | measured | step by step | one by one | compared | turned out | log"],
      ["The result", "fixed | solved | result | # | in the end | works | since then | faster"],
    ],
    model:
      "Our attendance app showed wrong totals, but only for some students and only on Mondays. First I checked the formula, and it was fine. Then I compared ten wrong records with ten right ones and noticed that all wrong ones came from late-night classes. The server used another time zone, so those classes landed on the next day. I stored the times with their zone and corrected 200 old records. It took four days to find and one hour to fix.",
    slip: "Going into so much detail that nobody can follow. Say why it was hard, then how you closed in on the cause.",
    next: "How would you find the same kind of problem faster today?",
  },
  {
    id: "missed-deadline",
    ask: "Tell me about a time you missed a deadline, or nearly did.",
    kind: "story",
    levels: WORKING,
    points: [
      ["What was promised and to whom", "deadline | promised | was due | client | manager | team | date"],
      ["When you noticed, and that you said so early", "noticed | realised | told | informed | early | as soon as | immediately | warned | before the"],
      ["You offered a choice", "option | either | or | offered | suggested | part of | smaller | extra | proposed | new date"],
      ["What you changed in how you plan", "since then | now i | estimate | buffer | learned | smaller steps | plan | next time | weekly"],
    ],
    model:
      "I promised a report for a Thursday and saw on Tuesday that the data was incomplete. I told my manager the same hour and gave her two options: the full report on Monday, or a report on two of three regions on Thursday, clearly marked. She took the second one for her meeting, and I sent the rest on Monday. Now I look at the raw data before I promise a date, not after.",
    slip: "Saying that it never happened. Also bad: telling them that you warned people only on the last day.",
    next: "How do you estimate how long something will take?",
  },
  {
    id: "learn-fast",
    ask: "Tell me about a time you had to learn something quickly.",
    kind: "story",
    levels: ALL,
    points: [
      ["What you had to learn and by when", "had to learn | needed to | never used | new | days | week | until | #"],
      ["How you chose what to learn first", "first | only | most important | basics | needed for | focus | small part | ignored"],
      ["Where you got help", "asked | documentation | colleague | friend | course | video | mentor | example | senior"],
      ["What you delivered with it", "built | made | finished | presented | delivered | result | worked | in the end | used | was ready | opened it | live | in use"],
    ],
    model:
      "On my second day as an intern I was asked to make a dashboard in Power BI, which I had never opened. I had one week. I did not take a long course. I wrote down the four charts my manager wanted and learned only what those needed. When I was stuck on one formula, I asked a colleague for fifteen minutes. On Friday the dashboard was ready, and the sales team opened it every Monday until I left.",
    slip: "Listing courses. Tell them what you skipped on purpose and what you had in your hands at the end.",
    next: "What did you misunderstand at first?",
  },
  {
    id: "several-tasks",
    ask: "How do you decide what to do first when everything is urgent?",
    kind: "talk",
    levels: ALL,
    points: [
      ["You write everything down first", "list | write down | write it | note | board | calendar"],
      ["You ask what happens if it waits", "impact | important | consequence | if it waits | who is waiting | blocked | deadline | value | cost"],
      ["You talk to the people who are waiting", "ask | tell | manager | talk | agree | inform | expectation | clarify"],
      ["You finish one thing at a time", "one at a time | one by one | focus | block | finish | first thing | morning"],
      ["An example from your own week", "for example | last week | last month | when i | in my | once"],
    ],
    model:
      "I write everything down, and next to each task I write who is waiting and what happens if it is done tomorrow. That usually leaves two real emergencies. If two people both need theirs first, I ask them or my manager instead of guessing. Then I finish one thing at a time. Last month I had a client bug, a report and a training on one day. The bug stopped a customer from paying, so it came first, and I moved the report by a day after asking.",
    slip: "“I am good at multitasking.” Say how you choose, and that you tell people when something has to wait.",
    next: "Tell me about a time you chose wrong.",
  },
  {
    id: "improved-something",
    ask: "Tell me about something you improved without being asked.",
    kind: "story",
    levels: ALL,
    points: [
      ["What annoyed you or others", "noticed | annoying | every day | every week | took | waste | by hand | slow | mistakes | confusing"],
      ["The small first version you made", "made | wrote | built | created | script | template | sheet | list | small | first version"],
      ["You asked the people who use it", "asked | showed | feedback | team | tried | users | colleague | checked with"],
      ["What it saved or changed", "saved | # | now | faster | fewer | instead of | less | result | still use"],
    ],
    model:
      "Every Monday two of us copied numbers from five emails into one sheet, and there was always a mistake. I noticed that the emails had the same format, so I wrote a small script in one evening. I ran it beside the manual way for three weeks and showed my colleague where they differed. Now it takes two minutes instead of an hour, and the team still uses it.",
    slip: "Changing things alone and in secret. Show that you spoke to the people who were affected.",
    next: "What would you improve in the way you prepared for today?",
  },
  {
    id: "little-information",
    ask: "Tell me about a decision you made without having all the facts.",
    kind: "story",
    levels: LATER,
    points: [
      ["What you knew and what you did not", "did not know | unknown | not sure | missing | only knew | assumption | no data | unclear"],
      ["Why waiting was worse", "waiting | delay | deadline | cost | lose | had to decide | no time | risk"],
      ["How you kept the risk small", "small | test | reversible | roll back | pilot | first step | limited | one region | backup plan | go back | in any case | second supplier | could still | only a part | a third of"],
      ["What you checked afterwards", "checked | measured | after | review | week later | result | turned out | learned | #"],
    ],
    model:
      "A supplier stopped answering ten days before our launch. I did not know if they were late or gone. Waiting could have cost us the launch, so I ordered a third of the parts from a second supplier, which we could use later in any case. I set a date on which we would switch fully. The first supplier came back, two days late. We had paid a little more, and we launched on time. After that we kept two suppliers for every important part.",
    slip: "Presenting a guess as courage. Show how you limited the damage if you were wrong.",
    next: "What would have made you change your mind?",
  },
];
