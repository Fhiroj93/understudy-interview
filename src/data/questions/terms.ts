import { ALL, EARLY, WORKING, type Question } from "../types";

/** The practical questions. They decide more offers than people think, and an honest, prepared answer always wins. */
export const terms: readonly Question[] = [
  {
    id: "salary-expectation",
    ask: "What salary do you expect?",
    kind: "talk",
    levels: ALL,
    points: [
      ["You know the usual range for this work", "range | between | market | research | similar | usual | average | glassdoor | in this city | #"],
      ["You name a range or ask for theirs, politely", "range | what is your | your budget | would you share | between | lakh | per year | per month | lpa"],
      ["What you base it on", "because | based on | experience | skills | responsibility | role | my current"],
      ["You stay open for the whole package", "open | flexible | whole package | benefits | learning | discuss | total | growth"],
    ],
    model:
      "I looked at similar jobs for people with my experience in Pune, and most pay between five and seven lakh a year. Based on my internship and the tests I can already write, I would feel good in the upper half of that. I am open, because the work, the team and the learning matter too. May I ask which range you planned for this role?",
    slip: "“As per company norms” gives your say away, and a random high number is hard to defend. As a fresher in a campus drive the pay is often fixed. Then just say that you know it and agree with it.",
    next: "We can offer a bit less than that. What do you say?",
  },
  {
    id: "relocate-shifts",
    ask: "Are you ready to relocate or to work in shifts?",
    kind: "talk",
    levels: ALL,
    points: [
      ["A clear yes, no or yes with a condition", "yes | no | i can | i am ready | i am open | i cannot | i would | comfortable | happy to"],
      ["What you need to make it work", "need | weeks | notice | time to | accommodation | transport | family | arrange | cab | plan"],
      ["A sign that you have thought about it", "because | i lived | before | hostel | my brother | friend | already | checked | experience | thought about"],
      ["A question about the details", "which city | how often | how long | rotate | when | what are the | would the"],
    ],
    model:
      "Yes, I can relocate. I lived in a hostel for four years, so a new city is fine for me. I would need about two weeks to find a room. Night shifts are possible too, if they rotate and there is transport home. May I ask which city it would be, and how often the shifts change?",
    slip: "Saying yes to everything and changing your mind after the offer. A clear limit, said politely, is respected.",
    next: "What if the shift changes after you join?",
  },
  {
    id: "low-marks",
    ask: "Your marks are a little low, or you had a backlog. What happened?",
    kind: "talk",
    levels: ["fresher"],
    points: [
      ["You say it plainly and take responsibility", "yes | my marks | my cgpa | backlog | i failed | my fault | i did not | i should have"],
      ["One short reason, no drama", "because | reason | in my second | in my first | illness | too much | family | did not manage"],
      ["What you did to clear it", "cleared | passed | improved | next attempt | asked | studied | changed | since then | later semester"],
      ["Proof that you can do the work", "project | built | internship | course | # | certificate | problems | github | portfolio"],
    ],
    model:
      "Yes, I have a CGPA of 6.4, and I failed one maths paper in my second year. I spent too much time on the robotics club and planned badly. I cleared the paper in the next attempt, and my last three semesters were above 7. My marks do not show it well, but I can show you two projects that people use, and I am happy to solve a problem with you now.",
    slip: "Blaming the teachers or the system, or hiding a backlog. They will see the mark sheet, so say it first and calmly.",
    next: "Which subject did you enjoy most, and what do you still remember from it?",
  },
  {
    id: "gap",
    ask: "I see a gap in your résumé. Can you tell me about it?",
    kind: "talk",
    levels: ALL,
    points: [
      ["The reason in one calm sentence", "because | i was | i took | family | health | exam | preparing | laid off | care | break | travelled"],
      ["What you did in that time", "learned | learnt | course | helped | project | freelance | studied | practised | volunteered | read"],
      ["Why you are ready now", "now | ready | since | back | finished | solved | full time | can start | looking forward"],
      ["A turn to the job", "this role | this job | here | your | skills | use | ready to work | full time | this kind of work | back to work"],
    ],
    model:
      "I took ten months off to care for my father after an operation. He is well now. During that time I kept my hands busy: I finished a course in accounting software and did the books for two small shops in my street. So I am ready to work full time again, and the shops showed me that I like exactly this kind of work.",
    slip: "Telling too much about health or family. One sentence is enough, you do not owe the details to anyone.",
    next: "How will you get back up to speed?",
  },
  {
    id: "notice-period",
    ask: "What is your notice period, and can you join earlier?",
    kind: "talk",
    levels: WORKING,
    points: [
      ["The exact number of days", "# | days | month | weeks | notice"],
      ["What your contract allows", "contract | buy out | buyout | negotiate | leave balance | policy | manager | allowed"],
      ["You leave your team in good order", "hand over | handover | finish | team | responsible | document | training | proper"],
      ["The earliest honest date", "earliest | can join | could start | by | from | first week | date"],
    ],
    model:
      "My notice period is 60 days. My contract allows a buyout, and I have twelve days of leave left, so with my manager's agreement I could join in about five weeks. I would like to hand over my project properly, because the team depends on it. I can give you a firm date two days after I receive the written offer.",
    slip: "Promising an early date that you cannot keep. Do not resign before you have the offer in writing.",
    next: "What will you do if your company makes a counter offer?",
  },
  {
    id: "bond",
    ask: "We ask for a two-year service agreement. Is that a problem for you?",
    kind: "talk",
    levels: EARLY,
    points: [
      ["You ask to read the terms first", "read | terms | document | in writing | copy | look at | details | go through"],
      ["What happens if you leave early", "leave early | amount | penalty | pay | break | conditions | if i leave | what happens"],
      ["What you get in return", "training | learn | in return | certificate | invest | mentor | growth"],
      ["A polite answer without pressure", "i am open | i understand | happy to | time | decide | fine | i plan to stay | comfortable"],
    ],
    model:
      "I understand why you ask, because training costs money. I plan to stay and learn, so two years is not a problem in itself. Before I agree I would like to read the terms: what training I get, what happens if I have to leave early, and which amount is written there. Could you send me a copy? I will answer within two days.",
    slip: "Signing without reading, or handing over original certificates. Ask for the text, read it calmly, and show it to someone you trust.",
    next: "What if I told you that you must sign today?",
  },
  {
    id: "other-offers",
    ask: "Do you have other offers, or are you interviewing elsewhere?",
    kind: "talk",
    levels: ALL,
    points: [
      ["The truth, without company names if you prefer", "yes | no | i am | one offer | two | interviewing | in process | other companies | not yet"],
      ["What you compare", "matters | important | compare | work | team | learn | role | not only | salary"],
      ["Where this job stands for you", "first choice | prefer | favourite | this role | your | most interesting | excited"],
      ["Any date they should know", "by | until | date | week | deadline | days | answer"],
    ],
    model:
      "Yes, I am talking to two other companies, and one of them asks for an answer by the 20th. I compare the work I would do in the first year more than the salary. Your role is my first choice, because I would work on a product and not only on tickets. If it is possible to hear from you before the 20th, that would help me a lot.",
    slip: "Inventing an offer to create pressure. It is a small world, and they may ask for proof.",
    next: "If both offers paid the same, how would you decide?",
  },
];
