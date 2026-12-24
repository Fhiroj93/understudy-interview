import { ALL, EARLY, type Question } from "../types";

export const javascript: readonly Question[] = [
  {
    id: "var-let-const",
    ask: "What is the difference between var, let and const in JavaScript?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["let and const live inside their block", "block scope | block scoped | inside the block | curly | block"],
      ["var lives in the whole function", "function scope | function scoped | whole function"],
      ["const cannot be assigned again", "cannot be reassigned | reassign | assigned again | cannot assign | constant reference"],
      ["But the content of a const object can change", "object can | array can | content | properties | push | mutable | still change"],
      ["Using a let too early is an error, a var is undefined", "hoist | temporal dead zone | undefined | before the declaration | error"],
      ["What you use yourself", "i use const | prefer const | by default | const first | avoid var"],
    ],
    model:
      "let and const exist only inside the block where I write them. var belongs to the whole function, which causes surprises in loops. const cannot be assigned again, but if it holds an array, I can still push into it. All three are hoisted, but a var is undefined before its line, and using let or const too early throws an error. I use const by default, let when the value must change, and var never in new code.",
    slip: "Saying that const makes an object unchangeable. For that you need Object.freeze, and even that is only one level deep.",
    next: "What does a loop with var and setTimeout print, and why?",
  },
  {
    id: "closure",
    ask: "What is a closure? Where have you used one?",
    kind: "explain",
    levels: ALL,
    points: [
      ["A function that remembers the variables around it", "remember | outer variable | variables around | surrounding scope | outer function | lexical"],
      ["Even after the outer function has finished", "after | finished | returned | has ended | still access"],
      ["A real use", "counter | private | callback | event handler | debounce | factory | hook | setTimeout | for example"],
      ["Something to watch out for", "memory | old value | stale | loop | var | same variable | leak"],
    ],
    model:
      "A closure is a function that remembers the variables from the place where it was created, even after that place has finished. For example, makeCounter has a variable count and returns a function that adds one to it. Nobody else can touch count, so it is private. I use closures all the time without thinking, in event handlers and in debounce, where the timer lives in the outer function. Two things to watch: a closure keeps its variables in memory, and in React an old closure can still see an old value.",
    slip: "Giving a textbook sentence only. Write or describe the counter, it takes ten seconds.",
    next: "Write a function that can be called only once.",
  },
  {
    id: "double-vs-triple-equals",
    ask: "What is the difference between == and === in JavaScript?",
    kind: "explain",
    levels: ["fresher"],
    points: [
      ["=== compares value and type", "type | strict | value and type | without conversion | no conversion"],
      ["== converts the types first", "convert | coercion | conversion | loose | changes the type"],
      ["A surprising example", "0 | empty string | null | undefined | false | for example | string"],
      ["What you use, and why", "always use | i use | prefer | default | avoid | bugs"],
      ["Objects are equal only when they are the same object", "same object | reference | objects | arrays | two objects"],
    ],
    model:
      "Three equals signs compare value and type, without changing anything. Two equals signs first convert the types, and the rules are hard to remember: 0 == '' is true, but '0' == '' is false. So I always use three. The one case where some people use two is x == null, which is true for null and undefined. And with both, two different objects with the same content are not equal, because objects are compared by reference.",
    slip: "Saying that === is about speed. It is about avoiding surprises.",
    next: "How would you compare two arrays by their content?",
  },
  {
    id: "event-loop",
    ask: "JavaScript has one main thread. How can it still do several things at once?",
    kind: "explain",
    levels: ALL,
    points: [
      ["One call stack does one thing at a time", "call stack | one thing at a time | single thread | one thread"],
      ["Waiting is done outside, by the browser or Node", "browser | node | web api | outside | background | network | timer"],
      ["Finished work puts a callback into a queue", "queue | callback | waiting line | task"],
      ["The event loop takes the next one when the stack is empty", "event loop | stack is empty | when it is free | picks | takes the next"],
      ["Promises come before timers", "microtask | promise & before | promises first | then & before"],
      ["Long work blocks everything", "block | freeze | long | web worker | split"],
    ],
    model:
      "The JavaScript code itself does one thing at a time. But waiting for a network answer or a timer is not done by JavaScript. The browser does that. When the answer is there, a callback goes into a queue. The event loop takes the next callback when the call stack is empty. Callbacks from promises go into a special queue that is emptied first, so a resolved promise runs before a setTimeout of zero. The important part in practice: if my function calculates for two seconds, nothing else can run and the page freezes. Then I split the work or use a worker.",
    slip: "Saying that async code runs in parallel. Your own code never does, only the waiting does.",
    next: "In which order do these print: a log, a setTimeout of 0, and a resolved promise?",
  },
  {
    id: "promises-async-await",
    ask: "What is a promise, and what does async/await change?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["A promise stands for a value that comes later", "later | future | not yet | eventually | placeholder"],
      ["It is pending, then fulfilled or rejected", "pending | fulfilled | resolved | rejected"],
      ["await pauses the function, not the whole page", "pauses | waits | does not block | only the function | not the page | not the thread"],
      ["Errors: catch, or try and catch", "try | catch | error | reject"],
      ["Independent requests can run together", "promise.all | promise all | parallel | at the same time | together | one after the other"],
    ],
    model:
      "A promise is an object for a value that comes later, like a receipt for food I ordered. It is pending first, and then it is fulfilled with a value or rejected with an error. async/await is a nicer way to write the same thing. await pauses my function until the promise is done, but the page stays alive. I handle errors with try and catch. A common mistake is awaiting two independent requests one after the other. With Promise.all they run together, and I wait only for the slower one.",
    slip: "Forgetting error handling. A rejected promise without catch is a bug that nobody sees.",
    next: "What happens with Promise.all if one of the requests fails?",
  },
  {
    id: "this-keyword",
    ask: "How does JavaScript decide what “this” is?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["It depends on how the function is called", "how it is called | how the function is called | call site | depends on the call"],
      ["Called on an object, it is that object", "object before the dot | the object | method | before the dot"],
      ["Called alone, it is undefined in strict mode", "undefined | strict mode | global | window"],
      ["Arrow functions take it from outside", "arrow function | arrow & outside | surrounding | lexical"],
      ["bind, call and apply set it", "bind | call and apply | apply"],
    ],
    model:
      "For a normal function it depends on how it is called, not where it is written. If I call user.greet(), this is user. If I put greet into a variable and call it alone, this is lost: it is undefined in strict mode. That is why a method that I pass as a callback often breaks. I can fix that with bind. Arrow functions are different. They have no this of their own and take it from the place where they were written, so they are good for callbacks inside a method.",
    slip: "Using an arrow function as a method of an object and expecting this to be the object.",
    next: "What is “this” inside a class method that you use as a click handler?",
  },
  {
    id: "event-delegation",
    ask: "What is event bubbling, and how can you use it?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["An event goes from the clicked element up through its parents", "up | parent | bubbles | outer | upwards | ancestors"],
      ["So one listener on the parent is enough", "one listener | single listener | on the parent | delegation | delegate"],
      ["event.target tells you what was clicked", "target | closest | which element"],
      ["It also works for elements that are added later", "added later | new items | dynamic | later | new elements"],
      ["You can stop it, but you rarely should", "stoppropagation | stop propagation | stop | prevent"],
    ],
    model:
      "When I click a button inside a list, the click first reaches the button and then bubbles up to the list item, the list and the page. I can use that: instead of a listener on every one of 500 rows, I put one on the list and look at event.target to see which row it was. That is called delegation. It uses less memory, and it also works for rows that are added later. stopPropagation stops the bubbling, but I use it rarely, because other code may wait for that click.",
    slip: "Mixing up stopPropagation and preventDefault. The second one stops what the browser would do, like following a link.",
    next: "Which events do not bubble?",
  },
  {
    id: "debounce-throttle",
    ask: "What is the difference between debounce and throttle?",
    kind: "explain",
    levels: ALL,
    points: [
      ["Both limit how often a function runs", "limit | how often | too often | many times | fewer calls | rate"],
      ["Debounce waits until it is quiet", "until | stops | quiet | pause | after the last | no more"],
      ["Throttle runs at most once in a set time", "at most | every | once per | regular | interval | fixed"],
      ["Search field: debounce", "search | typing | input | autocomplete | resize"],
      ["Scrolling or dragging: throttle", "scroll | drag | mouse move | position"],
    ],
    model:
      "Both stop a function from running too often. Debounce waits until the events stop. In a search field I wait until the person has not typed for 300 milliseconds, and then I send one request instead of eight. Throttle runs at a steady rate while events keep coming, for example at most every 100 milliseconds while someone scrolls. So: debounce when only the final value counts, throttle when I need updates along the way.",
    slip: "Using debounce for scrolling. Then nothing happens until the person stops.",
    next: "How would you write debounce yourself?",
  },
  {
    id: "shallow-vs-deep-copy",
    ask: "How do you copy an object in JavaScript, and what can go wrong?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["An assignment copies nothing, both names point to one object", "same object | reference | assignment | both point | not a copy | both names"],
      ["Spread or Object.assign copy one level", "spread | object.assign | shallow | first level | one level | top level"],
      ["Nested objects are still shared", "nested | inner | shared | still the same | deeper"],
      ["structuredClone makes a deep copy", "structuredclone | structured clone | deep copy | deep clone"],
      ["The JSON trick loses things", "json | date | function | undefined | loses"],
    ],
    model:
      "Writing b = a copies nothing. Both names point to the same object. With the spread syntax, {...a}, I get a new object, but only the first level is copied. If a has an address object inside, both copies share it, and a change in one shows up in the other. For a full copy I use structuredClone. The old trick with JSON.stringify and JSON.parse turns dates into text and drops functions and undefined values. In React I usually copy only the levels that I change.",
    slip: "Believing that the spread syntax is a deep copy. It is the most common state bug in React.",
    next: "How do you change one field deep inside a state object without touching the old one?",
  },
];
