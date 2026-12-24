import { ALL, EARLY, type Question } from "../types";

export const business: readonly Question[] = [
  {
    id: "what-does-a-ba-do",
    ask: "What does a business analyst do, in your own words?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["Finds out what the business really needs", "really need | needs | problem behind | understand the problem | find out | why"],
      ["Stands between the people who ask and the people who build", "between | bridge | translate | developers | business side | both sides"],
      ["Writes it down so that it can be built and tested", "requirement | user story | document | acceptance criteria | write | process map | diagram | describe the need | clear rules | can build it | describe & build"],
      ["Checks that the result solves the problem", "check | test | result | solves | after | acceptance | value | success"],
    ],
    model:
      "A business analyst makes sure that the right thing gets built. People often come with a solution, like “we need a new report”. I ask what they want to decide with it, and sometimes the real problem is something else. Then I describe the need so that developers can build it and testers can check it, with examples and clear rules. During the work I answer questions, and at the end I check whether the problem is really gone. So I translate in both directions, and I say no to things that help nobody.",
    slip: "“I write documents.” Documents are the tool. The job is that the right problem gets solved.",
    next: "How is that different from a product manager?",
  },
  {
    id: "gather-requirements",
    ask: "How do you find out what people really need?",
    kind: "explain",
    levels: ALL,
    points: [
      ["Talk to the people who do the work, not only to managers", "interview | talk to | users | people who | daily work | staff | not only the manager"],
      ["Watch them work", "watch | observe | shadow | sit next to | show me | see how"],
      ["Ask why, until you reach the problem", "ask why | why | five whys | root | behind | open questions"],
      ["Workshops, documents, data", "workshop | document | data | survey | existing | reports | complaints | tickets"],
      ["Say it back and let them confirm it", "say it back | confirm | repeat | summary | prototype | sketch | sign off | example | feedback"],
    ],
    model:
      "I start with the people who do the work every day, because the manager often describes how it should be, not how it is. I ask them to show me a normal case and a strange one, and I watch. When someone asks for a feature, I ask what they would do with it, and why, until I see the real problem. I also look at complaints and at the data. Then I say it back in my own words, with a small sketch and two examples, and ask: “Is that right? What did I miss?” That last question brings out the most important things.",
    slip: "Sending a form with twenty questions and waiting for the answers.",
    next: "What do you do when a user says “It should just be like in Excel”?",
  },
  {
    id: "functional-vs-non-functional",
    ask: "What is the difference between functional and non-functional requirements?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["Functional: what the system does", "what the system does | what it does | feature | function | user can | action"],
      ["Non-functional: how well it does it", "how well | quality | speed | security | performance | reliable | availability | usability"],
      ["An example of each", "for example | seconds | search | login | send | booking | password | users at the same time"],
      ["Non-functional ones need a number", "number | measure | # | seconds | percent | testable | concrete"],
      ["Forgetting them is expensive", "forget | late | expensive | too late | hard to change | architecture | redesign"],
    ],
    model:
      "A functional requirement says what the system does: “A customer can cancel a booking until one hour before departure.” A non-functional requirement says how well: how fast, how safe, for how many people. “The search answers in under two seconds with 500 users at the same time.” It needs a number, because nobody can test “fast”. People often forget the second kind, and it is expensive to add later. A system that was planned for 50 users cannot simply be turned into one for 50,000.",
    slip: "Writing “The system should be user friendly and fast.” That is a wish, not a requirement.",
    next: "Give me three non-functional requirements for a hospital app.",
  },
  {
    id: "user-story",
    ask: "How do you write a good user story?",
    kind: "explain",
    levels: ALL,
    points: [
      ["Who, what and why", "as a | who & what & why | so that | role | goal | benefit"],
      ["Acceptance criteria that can be tested", "acceptance criteria | given | when & then | testable | done when | conditions"],
      ["Small enough for one sprint", "small | one sprint | few days | split | slice | not too big"],
      ["It is the start of a conversation", "conversation | discuss | talk | team | questions | together | refinement"],
      ["Examples and special cases", "example | special case | edge case | what if | error | empty | exception"],
    ],
    model:
      "I write who wants something, what, and why: “As a patient I want to move my appointment online, so that I do not have to call during work.” The “so that” is the most important part, because the team may find a better way to reach it. Then I add acceptance criteria that can be tested, for example “a patient cannot move an appointment that starts in less than two hours”. The story should be small enough to finish in a few days. And it is not a contract. I go through it with the developers and testers before we start, and they always find a case that I missed.",
    slip: "“As a user I want a database table.” That is a task for the team, not a need of a user.",
    next: "Split this story: “As a customer I want to pay online.”",
  },
  {
    id: "prioritise-requirements",
    ask: "You have forty requests and room for ten. How do you choose?",
    kind: "explain",
    levels: ALL,
    points: [
      ["Go back to the goal", "goal | objective | strategy | what we want to reach | target | purpose"],
      ["Compare value and effort", "value | effort | cost | benefit | impact | return"],
      ["Law, risk and things that depend on each other", "law | legal | risk | depends | dependency | deadline | must first | blocks"],
      ["A simple method that everyone understands", "moscow | must have | rice | matrix | score | kano | ranking | points"],
      ["Decide together and say openly what is out", "stakeholders | together | not now | say no | openly | explain | transparent | agree"],
    ],
    model:
      "First I ask what we want to reach this quarter, because without a goal everything is important. Then I place each request by value and by effort, together with someone from the team, because I would guess the effort wrong. Things that the law demands or that others depend on go up. For the discussion I like MoSCoW: must, should, could, won't this time. The last group is the most useful one, because it is honest. I show the list to everyone who asked, with the reason. People accept a no more easily than silence.",
    slip: "Doing what the loudest or the highest person wants, and calling it priority.",
    next: "The sales director insists on her feature. It has little value. What do you say?",
  },
  {
    id: "stakeholders-disagree",
    ask: "Two departments want opposite things from the same system. What do you do?",
    kind: "explain",
    levels: ALL,
    points: [
      ["Listen to each side alone first", "each side | separately | one by one | listen | both | alone"],
      ["Find the need behind each wish", "need behind | why | reason | interest | what they really | problem behind"],
      ["Put facts on the table", "data | facts | numbers | cost | how often | example | measure"],
      ["Offer options with their price", "option | alternative | compromise | setting | both can | trade | solution"],
      ["Someone with the right to decide decides, and it is written down", "decide | sponsor | owner | decision | escalate | write | document"],
    ],
    model:
      "I talk to each side alone first and ask what goes wrong today. Often the wishes are opposite, but the needs are not. In one case sales wanted fewer fields in the order form, and finance wanted more. Sales needed speed, finance needed the tax number. So we asked for the tax number only once per customer. If there is no such way, I write down two or three options with cost and effect, and bring both sides together. If they still disagree, the sponsor decides, and I write down the decision and the reason. My job is a good decision, not a winner.",
    slip: "Choosing a side quietly, or building both and making the system impossible to use.",
    next: "What if the sponsor does not want to decide?",
  },
  {
    id: "agile-vs-waterfall",
    ask: "When does agile work well, and when is a fixed plan better?",
    kind: "explain",
    levels: ALL,
    points: [
      ["Agile: small steps with feedback after each", "small steps | iteration | sprint | feedback | every two weeks | step by step"],
      ["Good when needs are unclear or change", "unclear | change | uncertain | not know | new product | learn"],
      ["Waterfall: plan, build, test, one after the other", "one after the other | phases | sequential | fixed plan | all planned | up front"],
      ["Good when needs are fixed or mistakes are very expensive", "fixed | regulation | bridge | hardware | contract | safety | known | building | expensive to change"],
      ["Many projects mix both", "mix | hybrid | both | combine | milestones"],
    ],
    model:
      "Agile means that we build a small part, show it, learn and adjust, usually every one or two weeks. It fits when nobody knows the exact answer yet, like in a new app. A fixed plan means that we decide first and then build in phases. It fits when the needs are clear and changes are very expensive, like a bridge, or a system that a law describes in detail. Many real projects are a mix: a fixed date and budget outside, small steps with feedback inside. The method is only a tool. What matters is how early we find out that we are wrong.",
    slip: "Saying that agile means no plan and no documents. It means planning often.",
    next: "How do you handle a client who wants agile work but a fixed price?",
  },
  {
    id: "measure-success",
    ask: "How do you know that a project was a success?",
    kind: "explain",
    levels: ALL,
    points: [
      ["Define it before you start", "before | at the start | define | agree | beginning"],
      ["A number for the problem, not for the work done", "number | measure | kpi | metric | # | result | outcome"],
      ["Know the value before the change", "baseline | today | before the change | currently | compare | starting"],
      ["Look again some weeks later", "weeks later | months | after launch | after release | follow up | check again"],
      ["Ask the people who use it", "users | ask | feedback | use it | survey | satisfied | adoption"],
    ],
    model:
      "Being on time and in budget only says that we delivered something. Before we start, I ask what will be different when it works, and I put a number on it. For example: today it takes nine days to approve a leave request, and we want two. I write down the value of today, or we can never show the change. Four to eight weeks after the launch I measure again and talk to the people who use it. If the number did not move, the project is not finished, even if every ticket is closed.",
    slip: "Naming only time, budget and scope. That measures the project, not its use.",
    next: "The number improved, but people hate the system. Was it a success?",
  },
  {
    id: "map-a-process",
    ask: "How do you analyse a process that is too slow?",
    kind: "explain",
    levels: ALL,
    points: [
      ["Draw how it really works today", "draw | map | today | as is | diagram | flowchart | swimlane | really works"],
      ["With the people who do it", "people who do | team | together | employees | walk through | ask them"],
      ["Measure working time and waiting time", "waiting | time | measure | how long | how often | days | minutes"],
      ["Look for handovers, double work and approvals", "handover | twice | double | approval | copy | bottleneck | sent back | mistakes | unnecessary"],
      ["Try one change and measure again", "try | one change | pilot | measure again | small | test | improve"],
    ],
    model:
      "I draw the process as it really is, together with the people who do it, step by step, with who does what. Then I write two times on each step: how long the work takes and how long it waits. In most offices the work takes one hour and the waiting takes eight days. I look for places where a file changes hands, where someone types the same data again, and for approvals that are never refused. Then I ask what would happen if we left that step out. We try one change with one team for two weeks and compare the numbers.",
    slip: "Buying software for a bad process. Then you have a fast bad process.",
    next: "People are afraid that your analysis will cost them their job. How do you deal with that?",
  },
];
