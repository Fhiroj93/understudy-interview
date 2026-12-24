import { ALL, EARLY, WORKING, type Question } from "../types";

export const motivation: readonly Question[] = [
  {
    id: "why-hire-you",
    ask: "Why should we hire you?",
    kind: "talk",
    levels: ALL,
    points: [
      ["What they need, in your own words", "you need | you are looking for | job description | this role needs | your team | the advert | someone who"],
      ["Your two best matches for it", "i have | i can | my experience | i know | i worked | skills | i built"],
      ["Proof for at least one of them", "# | for example | project | internship | when i | result | built"],
      ["What you will do in the first months", "first month | first week | start | from day one | quickly | learn | contribute | help you"],
    ],
    model:
      "Your advert asks for someone who can test the app and also talk to customers. I can do both. I wrote 60 test cases for our college app, and for one year I answered questions at a phone shop, so I know how people describe a problem. I am new to your industry, but I learn a product by using it every day. In the first month I would like to read old customer complaints and turn the most common ones into tests.",
    slip: "“I am hardworking and passionate.” Everyone says that. Match two of their needs with two facts.",
    next: "What is missing in your profile for this job?",
  },
  {
    id: "why-this-company",
    ask: "Why do you want to work here?",
    kind: "talk",
    levels: ALL,
    points: [
      ["One fact about them that is not on every company's site", "i read | i saw | i used | your product | your app | your blog | your customers | i spoke | you launched | noticed"],
      ["Why that matters to you", "because | matters to me | interests me | i like | i care | i want to"],
      ["What you bring to it", "i can | my experience | i have | i worked | contribute | help"],
      ["What you hope to learn", "learn | grow | improve | experience with | next step"],
    ],
    model:
      "I used your app to book bus tickets for my parents, and I noticed that it works in Marathi and with a bad connection. Most apps forget those people. I like products like that, because I come from a small town myself. I have built two simple web apps that work offline, so I can help there. And I want to learn how a team ships to millions of phones without breaking things.",
    slip: "“It is a reputed company with good growth.” That fits every company. Spend twenty minutes with their product before the interview.",
    next: "What would you change in our product?",
  },
  {
    id: "five-years",
    ask: "Where do you see yourself in five years?",
    kind: "talk",
    levels: ALL,
    points: [
      ["A direction, not a job title you must have", "i want to | i would like to | i see myself | i hope | become | direction"],
      ["The skills you want to have by then", "skill | learn | better at | expert | deep | experience | lead | mentor"],
      ["The first step you take now", "first | start | this year | right now | already | currently | begin"],
      ["How this job fits in", "this role | this job | here | your team | your company | this position"],
    ],
    model:
      "In five years I want to be the person a team asks when a data question is hard. For that I need strong basics first, so in the next two years I want to work on many different reports and learn from people who are better than me. Later I would like to guide one or two juniors. This job fits, because your analysts sit with the business teams and see the real questions.",
    slip: "“In your chair” or “I have no idea”. Also avoid a plan that has nothing to do with this job.",
    next: "What would make you leave earlier than that?",
  },
  {
    id: "leave-current-job",
    ask: "Why do you want to leave your current job?",
    kind: "talk",
    levels: WORKING,
    points: [
      ["A true and calm reason", "because | reason | i want | looking for | limited | project ended | contract | grow | learn"],
      ["Something good about the job you have", "learned | grateful | good | enjoyed | thankful | great team | i like"],
      ["What you are moving towards", "next | looking for | want to work | more | bigger | this role | new | opportunity"],
      ["Why it is here and not anywhere", "your | this role | this job | here | this company"],
    ],
    model:
      "I have learned a lot in my current job, especially how to talk to customers. But we are a small agency, and each project ends after two months. I want to stay with one product for years, see what my decisions do, and fix them. Your team has worked on the same product since 2019, and that is exactly what I am looking for.",
    slip: "Complaining about a manager or a company. Even if you are right, they imagine you talking about them next year.",
    next: "What would have made you stay?",
  },
  {
    id: "different-degree",
    ask: "Your studies are in a different field. Why do you want this job?",
    kind: "talk",
    levels: EARLY,
    points: [
      ["How you came to this field", "started | discovered | first time | project | friend | course | noticed | became interested | during"],
      ["What you did to learn it", "learned | learnt | course | built | practised | project | internship | certificate | every day | freelance"],
      ["What your degree gives you here", "my degree | engineering | commerce | taught me | helps me | useful | background | numbers | discipline"],
      ["That it is a decision, not a last option", "i decided | i chose | i want | i am sure | long term | serious | career"],
    ],
    model:
      "I studied mechanical engineering, and in my third year I had to analyse sensor data from a machine. I enjoyed that more than the machine. So I learned Python and SQL in the evenings, and I have finished three small projects, the last one with real sales data from my uncle's shop. My degree taught me to check numbers and units before I trust them. I decided on data work a year ago, and I have not looked back.",
    slip: "Sounding sorry about your degree. Show the road you took and what you have already finished.",
    next: "What will you do if you miss your old field after a year?",
  },
  {
    id: "higher-studies",
    ask: "Are you planning higher studies or a government exam?",
    kind: "talk",
    levels: ["fresher"],
    points: [
      ["A clear and honest answer", "yes | no | not | i am not | i plan | at the moment | for now | right now"],
      ["Your reason", "because | i want | i prefer | reason | experience | family"],
      ["What they can count on", "next two years | next three years | at least | commit | long term | stay | focus | part time | weekend"],
    ],
    model:
      "Not in the next few years. I thought about a master's degree, but I want to work first, because I do not know yet which subject I would need. If I study later, I would look for a weekend programme beside the job. You can count on me being here and focused for the coming years.",
    slip: "Promising something you do not mean. If you do have an exam date, say it. A calm honest answer is better than leaving after two months.",
    next: "What would you do if you got a good admission offer next month?",
  },
  {
    id: "questions-for-us",
    ask: "Do you have any questions for us?",
    kind: "talk",
    levels: ALL,
    points: [
      ["A question about the daily work", "typical day | first month | first project | day to day | what would i | working on | first week"],
      ["A question about the team or how they work", "team | manager | work together | review | feedback | mentor | who would"],
      ["A question about how success is seen", "success | expect | expectation | after six months | good at this job | measure | challenge"],
      ["A question about the next step", "next step | when | hear from you | process | decision"],
    ],
    model:
      "Yes, three. What would I work on in the first month? How does the team give feedback, for example on code or on a report? And what does someone who is really good at this job do differently? If there is time: what is the next step, and when can I expect to hear from you?",
    slip: "Saying “No, everything is clear.” It sounds like you do not care. Prepare three questions and keep salary for the HR round.",
    next: "Which of these matters most to you?",
  },
];
