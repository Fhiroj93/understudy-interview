import { ALL, LATER, WORKING, type Question } from "../types";

export const peopleStories: readonly Question[] = [
  {
    id: "teammate-not-working",
    ask: "Tell me about a time when someone in your team did not do their part.",
    kind: "story",
    levels: ALL,
    points: [
      ["You talked to the person first, in private", "talked to him | talked to her | talked to them | spoke to | asked him | asked her | asked them | called | sat with | private | one to one"],
      ["You found out the reason", "reason | because he | because she | because they | turned out | found out | problem at home | did not understand | exam | unclear"],
      ["You found a fair way on", "agreed | split | divided | smaller | helped | together | new plan | deadline | swapped"],
      ["How it ended, for the work and for the person", "in the end | finally | finished | on time | result | submitted | since then | still"],
    ],
    model:
      "In our final year project one teammate missed two meetings and his part was empty a week before the review. I called him instead of writing in the group. It turned out that he did not understand the database part and was ashamed to say it. We sat together for two evenings, and I gave him the report pages, which he was good at. We submitted on time, and since then I ask on day one who feels unsure about their part.",
    slip: "Telling a story in which you are the hero and everyone else is lazy. Show that you asked before you judged.",
    next: "What would you do if he had missed the new date as well?",
  },
  {
    id: "disagreement",
    ask: "Tell me about a time you disagreed with a manager, a teacher or a senior colleague.",
    kind: "story",
    levels: ALL,
    points: [
      ["What the disagreement was about", "wanted | suggested | decided | thought | disagreed | plan | different"],
      ["You listened to their reason", "listened | asked why | understand | their reason | his reason | her reason | point of view | explained why"],
      ["You used facts, not volume", "data | numbers | example | showed | tested | compared | prototype | list | evidence | #"],
      ["You accepted the final decision", "accepted | agreed | decided | followed | respected | in the end | went with | supported"],
    ],
    model:
      "My manager wanted to launch a new form on Friday, and I thought it was risky. I asked why the date mattered, and learned that a client was visiting on Monday. So I tested the form with five people in one hour, and two of them could not finish it. I showed her the short videos and suggested that we fix two fields and launch on Saturday. She agreed. Later we had a similar case, she decided against me, and I supported that plan fully.",
    slip: "Saying “I never disagree.” It sounds like you hide your opinion. Also avoid stories where you won and made someone look bad.",
    next: "What do you do when you are sure you are right and you still lose?",
  },
  {
    id: "led-something",
    ask: "Tell me about a time you led something.",
    kind: "story",
    levels: ALL,
    points: [
      ["What you led, and who was with you", "led | team | captain | coordinator | responsible | people | members | #"],
      ["How you gave everyone a clear job", "divided | assigned | gave | tasks | list | plan | responsibility | each | who does what"],
      ["A problem on the way and what you did", "problem | difficult | cancelled | late | did not | suddenly | but | challenge | fixed | failed | went wrong | broke"],
      ["The result", "result | in the end | finished | # | on time | success | won | came"],
    ],
    model:
      "I led the registration desk at our college fest, with eight volunteers. I made one page with every task, a name and a time, and we practised the busy hour once. On the first day the internet failed. I had printed the lists the night before, so we worked on paper and typed the names in later. We checked in 900 people, and nobody waited longer than ten minutes. What I learned: people work better when they know why their small task matters.",
    slip: "Thinking that you need a title. Leading a study group, a trip or a small fix counts, if you made others able to act.",
    next: "Who in that team was hard to lead, and what did you do?",
  },
  {
    id: "explained-something",
    ask: "Tell me about a time you explained something difficult to someone.",
    kind: "story",
    levels: ALL,
    points: [
      ["Who the person was and what they knew already", "did not know | never used | beginner | no background | client | parents | junior | customer | asked what"],
      ["You used simple words, a picture or a comparison", "simple | like a | drew | picture | example | compared | step by step | diagram | without technical"],
      ["You checked that it was understood", "asked | repeat | tell me back | try it | question | checked | understood | own words"],
      ["What they could do afterwards", "after that | now | could | was able | result | finally | on their own | himself | herself | agreed | did it | understood | correctly | since then | same week"],
    ],
    model:
      "The owner of the shop where I worked wanted to know why he needed backups. I did not talk about servers. I asked him what would happen if his paper ledger burned tonight. Then I drew two boxes, the shop and his cousin's house, and said that a backup is a second ledger in the other house. I asked him to explain it to his son, and he did it correctly. The same week he agreed to weekly backups.",
    slip: "Only saying that you explained it well. Show how you noticed that the other person understood.",
    next: "Now explain your favourite topic to me as if I were twelve.",
  },
  {
    id: "hard-feedback",
    ask: "Tell me about feedback that was hard to hear.",
    kind: "story",
    levels: ALL,
    points: [
      ["The feedback itself, in plain words", "told me | said that | feedback | my manager | my teacher | review | mentor | friend"],
      ["How you reacted at first, honestly", "at first | upset | surprised | hurt | wanted to | thought | defensive | quiet | felt"],
      ["What you changed", "started | changed | practised | asked | since then | now i | every | began | tried"],
      ["How you know it worked", "later | better | next review | improved | said | result | # | noticed"],
    ],
    model:
      "After a presentation my mentor told me that nobody understood my first five slides. At first I was upset, because I had worked on them for days. Then I asked her which sentence lost her, and she was right: I had started with details. Now I write one sentence that says why it matters, and I test it on a friend. At the next review she said that it was the clearest talk of the day.",
    slip: "Choosing feedback that is really praise, or explaining why the other person was wrong.",
    next: "What feedback have you given to someone else?",
  },
  {
    id: "difficult-customer",
    ask: "Tell me about a difficult customer or client.",
    kind: "story",
    levels: WORKING,
    points: [
      ["What they were unhappy about", "angry | upset | unhappy | complained | wanted | problem | promised | late | refund"],
      ["You let them finish and repeated the problem", "listened | let him | let her | let them | repeated | calm | understood | apologised | sorry"],
      ["You said what you could do and by when", "offered | promised | by the | same day | tomorrow | hour | could do | solution | plan | option | by monday | by friday | by noon | that evening | the rest by | could correct"],
      ["What happened afterwards", "in the end | finally | stayed | thanked | renewed | result | # | since then | solved"],
    ],
    model:
      "A client called on a Friday evening and shouted, because his invoices had the wrong tax number. I let him finish, repeated the problem in one sentence and said sorry. I told him that I could correct the ten newest invoices that evening and the rest by Monday noon, and I sent him a message after each step. He stayed with us, and I asked our team to add a check, so that the number cannot be saved wrong again.",
    slip: "Making fun of the customer. Show respect for the person, even when they were wrong.",
    next: "When is it right to say no to a customer?",
  },
  {
    id: "convinced-someone",
    ask: "Tell me about a time you had to convince someone.",
    kind: "story",
    levels: ALL,
    points: [
      ["What you wanted and why it was hard", "wanted | idea | did not agree | refused | against | not interested | doubt | expensive | risk"],
      ["What mattered to the other person", "cared about | worried | needed | important to | his goal | her goal | their goal | afraid | asked what"],
      ["What you showed or tried", "showed | tried | small test | numbers | example | trial | offered | demo | one week | #"],
      ["The outcome", "agreed | in the end | finally | result | accepted | said yes | still use | convinced"],
    ],
    model:
      "I wanted our teaching group to move from phone calls to one shared calendar. The oldest teacher refused, because he was worried about losing track. So I did not talk about the tool. I asked him for his next week, put it in the calendar for him, and printed it. After one week without a double booking he agreed to try it for a month. We still use it today, and he is the one who reminds others.",
    slip: "Describing how long you talked. Say what you learned about the other person and what changed their mind.",
    next: "When did someone last change your mind?",
  },
  {
    id: "helped-someone-grow",
    ask: "Tell me about someone you helped to get better at their job.",
    kind: "story",
    levels: LATER,
    points: [
      ["Where the person stood at the start", "new | junior | struggled | first | afraid | missed | slow | mistakes | joined"],
      ["What you did regularly", "every week | weekly | one to one | reviewed | paired | sat with | feedback | practised | showed"],
      ["You gave them room to do it alone", "let him | let her | let them | on their own | own | trusted | gave him | gave her | gave them | responsibility"],
      ["What they can do now", "now | today | later | promoted | leads | # | alone | independent | result"],
    ],
    model:
      "A junior in my team wrote good code but never spoke in planning meetings, so people forgot him. We met for twenty minutes every week. I asked him to explain one design to me first, then to me and one more person, then to the team. I gave him a small feature to own from start to finish, and I did not step in when he chose another way than mine. Six months later he runs our planning meeting.",
    slip: "Talking only about yourself. The hero of this story is the other person.",
    next: "Tell me about someone you could not help. What did you learn?",
  },
];
