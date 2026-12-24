import { ALL, EARLY, LATER, WORKING, type Question } from "../types";

export const programming: readonly Question[] = [
  {
    id: "oop-four-ideas",
    ask: "What are the four main ideas of object-oriented programming?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["Encapsulation: data and its code live together, and the data is hidden", "encapsulation | hide data | hides the data | private | bundle"],
      ["Inheritance: a class takes over from another class", "inheritance | inherit | extends | parent class | child class | base class | subclass"],
      ["Polymorphism: the same call, different behaviour", "polymorphism | same method | many forms | same call | override"],
      ["Abstraction: show what it does, hide how", "abstraction | hide details | hides how | hide complexity | only what is needed | interface"],
      ["One example that ties them together", "for example | like a | car | animal | bank | shape | payment | in a"],
    ],
    model:
      "Encapsulation keeps data together with the code that changes it, and hides the data from outside. Inheritance lets one class take over the behaviour of another, but I use it carefully, because it ties the two closely together. Polymorphism means the same call can do different things, depending on the object. Abstraction shows what something does and hides how. For example, in a payment system card and UPI payments both have a pay method. The shop calls pay and does not care which one it has. That is abstraction and polymorphism at work. Each payment keeps its own details private, and that is encapsulation.",
    slip: "Reciting four definitions. One example that shows two of the ideas is worth more.",
    next: "Which of the four causes the most trouble in large programs, and why?",
  },
  {
    id: "class-vs-object",
    ask: "What is the difference between a class and an object?",
    kind: "explain",
    levels: ["fresher"],
    points: [
      ["A class is the plan", "blueprint | plan | template | definition | design | recipe"],
      ["An object is one real thing made from it", "instance | made from | created from | real thing | copy of | actual | built from | object is one | thing built"],
      ["Each object has its own values", "own values | own data | its own | different values | state | attributes | fields"],
      ["Objects are created while the program runs", "new | runtime | while the program runs | constructor | memory | created"],
    ],
    model:
      "A class is a plan, and an object is one thing built from that plan. If Student is a class, it says that every student has a name and a roll number, and can enrol in a course. Asha and Ravi are two objects. They follow the same plan, but each has its own name and number. The class is written once in the code. Objects are created while the program runs, as many as I need, and each one takes its own memory.",
    slip: "Saying only “an object is an instance of a class”. Add an example with two objects and different values.",
    next: "What does a constructor do?",
  },
  {
    id: "abstract-vs-interface",
    ask: "When would you use an interface, and when an abstract class?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["An interface is a promise about what a class can do", "contract | promise | what it can do | must have | method names | agreement | what a class can do | without saying how | says what & how"],
      ["An abstract class can share code and data", "shared code | common code | share | fields | state | implemented methods | partly"],
      ["One parent class, but many interfaces (in Java and C#)", "only one | multiple interfaces | many interfaces | single inheritance | several interfaces | more than one"],
      ["How you choose between them", "related | is a | unrelated | can do | closely | when i need | i would use | choose"],
    ],
    model:
      "An interface says what a class can do, without saying how. I use it when different things share an ability, for example an invoice and a photo can both be printed. An abstract class is a half-finished class. It can hold fields and working methods, so I use it when closely related classes share real code. In Java a class can extend only one class, but it can implement many interfaces. Since Java 8 interfaces can have default methods too, but they still cannot hold the state of an object.",
    slip: "Saying that an interface can never contain code. That was true before Java 8.",
    next: "Why did Java add default methods to interfaces?",
  },
  {
    id: "overloading-vs-overriding",
    ask: "What is the difference between method overloading and method overriding?",
    kind: "explain",
    levels: ["fresher"],
    points: [
      ["Overloading: same name, different parameters", "different parameters | different arguments | parameter list | number of parameters | type of parameters"],
      ["Overriding: a subclass replaces a method of its parent", "subclass | child class | parent | replaces | redefine | inherited | base class"],
      ["Overloading is decided when the code is compiled", "compile time | compiler | compiled | static"],
      ["Overriding is decided while the program runs", "runtime | run time | while running | program runs | dynamic"],
    ],
    model:
      "Overloading means several methods with the same name but different parameters, for example print with a number and print with a text. The compiler picks the right one. Overriding means that a subclass replaces a method it got from its parent, with the same name and the same parameters. Which version runs is decided while the program runs, from the real type of the object. So if a Dog overrides speak, I hear a bark, even if my variable has the type Animal.",
    slip: "Mixing up the two, or saying that a different return type alone is enough for overloading. In Java it is not.",
    next: "Can you override a static method in Java?",
  },
  {
    id: "passing-a-list",
    ask: "You pass a list to a function, and the function changes it. Does the caller see the change?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["Yes, when the function changes the same list", "yes | sees the change | same list | same object | affects | modified"],
      ["The function gets a reference, not a copy of the list", "reference | points to | pointer | address | not a copy | both names"],
      ["Assigning a new list inside changes nothing outside", "new list | reassign | assign | rebinding | outside stays | does not change outside | original stays"],
      ["Copy it when you want to be safe", "copy | clone | immutable | slice | duplicate | side effect"],
    ],
    model:
      "In Python, Java and JavaScript the answer is yes. The function does not get a copy of the list. It gets a reference to the same list, so adding an item is visible outside. But if the function sets its variable to a new list, only that local name moves, and the caller still has the old one. When a function should not change what it receives, I make a copy first and return the new list. That avoids surprises for whoever calls it.",
    slip: "Answering “it is passed by reference” and stopping. The case with the new list is the part they want to hear.",
    next: "What happens with a number instead of a list?",
  },
  {
    id: "recursion",
    ask: "What is recursion, and when is it a bad idea?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["A function that calls itself with a smaller problem", "calls itself | call itself | smaller problem | itself | smaller version"],
      ["A base case that stops it", "base case | stop condition | stops | end condition | termination"],
      ["Good for trees and nested data", "tree | nested | folder | directory | divide and conquer | graph | merge sort"],
      ["Every call uses the stack, so deep recursion can crash", "stack overflow | call stack | stack | memory | too deep | recursion limit | crash"],
      ["A loop or stored results can be better", "loop | iteration | iterative | memo | cache | store results | repeated"],
    ],
    model:
      "Recursion is when a function solves a problem by calling itself with a smaller version of it. It needs a base case, or it never stops. It fits data that is nested, like folders: the size of a folder is the size of its files plus the size of its subfolders. It is a bad idea when it goes very deep, because every call takes space on the call stack and the program can crash. It is also slow when the same call is repeated, like in simple Fibonacci. Then I use a loop or store the results.",
    slip: "Forgetting the base case, or using factorial as the only example. A folder tree is easier to remember.",
    next: "How would you turn a recursive function into a loop?",
  },
  {
    id: "handling-errors",
    ask: "How do you handle errors in a program?",
    kind: "explain",
    levels: ALL,
    points: [
      ["Check input early", "validate | check input | early | before | wrong input | invalid"],
      ["Catch only what you can deal with", "specific | only catch | can handle | not catch everything | let it | particular exception"],
      ["Never hide an error", "swallow | hide | ignore | empty catch | silent | log | never hide"],
      ["A clear message for the user, details for the developer", "user message | clear message | friendly | log | details | stack trace | what to do"],
      ["Clean up in every case", "finally | close | clean up | with statement | release | roll back"],
    ],
    model:
      "I check input early, so that wrong data does not travel through the program. I catch an error only where I can do something about it, like trying again or asking the user for another file, and I catch the specific type, not everything. I never leave a catch block empty, because then nobody knows why the result is wrong. The user gets a short message that says what to do next, and the log gets the details. And files or connections are closed in every case, with finally or a with block.",
    slip: "Saying “I use try and catch” and nothing more. The interesting part is what you do inside.",
    next: "When would you let a program crash on purpose?",
  },
  {
    id: "composition-over-inheritance",
    ask: "What do people mean by “prefer composition over inheritance”?",
    kind: "explain",
    levels: WORKING,
    points: [
      ["Composition: an object uses other objects", "has a | contains | uses | made of | parts | composed | holds"],
      ["Inheritance ties a class tightly to its parent", "tight | coupled | coupling | depends on the parent | fragile | breaks | changes in the parent"],
      ["Parts can be swapped or tested alone", "swap | replace | change at runtime | test | flexible | independent | mock"],
      ["When inheritance is still right", "is a | real | truly | framework | still | shallow | sometimes"],
    ],
    model:
      "With inheritance a class is a kind of its parent and gets everything from it, wanted or not. A change in the parent can break all children. With composition an object has parts and passes work on to them. For example, instead of EmailReport and PdfReport classes with a shared parent, I have one Report that receives a sender. I can swap the sender, and I can test the report with a fake one. Inheritance is still fine when something truly is a special case of the other, and the tree stays shallow.",
    slip: "Turning it into a rule without exceptions. Say what each one costs.",
    next: "Tell me about an inheritance tree that went wrong in your code.",
  },
  {
    id: "code-review",
    ask: "What do you look for when you review someone's code?",
    kind: "explain",
    levels: WORKING,
    points: [
      ["Does it solve the right problem, also at the edges", "requirement | right problem | edge case | correct | empty | works | intent | ticket"],
      ["Are there tests that would fail if it broke", "test | tested | coverage"],
      ["Can the next person read it", "readable | names | naming | simple | understand | clear | small | could read | read it | colleague & read"],
      ["Security, data and speed where they matter", "security | performance | sql | input | permission | slow | query | private"],
      ["A respectful tone", "ask | question | kind | respect | praise | suggest | why | polite | not personal"],
    ],
    model:
      "First I read what the change should do, because clean code for the wrong problem is still wrong. Then I check the edges: empty lists, two users at once, a failed network call. I look twice at anything that touches user input, private data or a slow query. I look for a test that would fail without this change. After that I ask if a new colleague could read it in six months. Style is the job of the formatter. In comments I ask questions instead of giving orders, I say which points are a must and which are only taste, and I also say what I liked.",
    slip: "Talking only about formatting. Tools do that.",
    next: "What do you do when the author disagrees with your comment?",
  },
  {
    id: "old-code",
    ask: "You take over old code that nobody wants to touch. How do you start?",
    kind: "explain",
    levels: LATER,
    points: [
      ["Learn what it does and who depends on it", "understand | read | who uses | run it | ask | depends | logs | talk to"],
      ["Pin down the behaviour with tests first", "test | safety net | current behaviour | before changing | snapshot"],
      ["Change it in small steps", "small steps | step by step | piece by piece | gradually | one part | small changes | refactor"],
      ["Start where it hurts most", "hurts | most bugs | changes often | most changed | risk | priority | expensive | value"],
      ["Be careful with a full rewrite", "rewrite | from scratch | replace | strangler | risky"],
    ],
    model:
      "I find out who depends on it and what it really does, from the logs and from the people who use it. Then I write tests around the parts I must change, which describe what it does today, even if that is strange. After that I improve it in small steps, and each step goes live. I start with the files that change often and break often, not with the ugliest ones. I would only rewrite it completely if small steps cost more, because a rewrite brings back bugs that were fixed years ago.",
    slip: "“I would rewrite it in a modern framework.” That is the most expensive answer you can give.",
    next: "How do you explain this work to a manager who wants new features?",
  },
];
