import { ALL, EARLY, WORKING, type Question } from "../types";

export const dataStructures: readonly Question[] = [
  {
    id: "array-vs-linked-list",
    ask: "What is the difference between an array and a linked list, and when would you choose each?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["An array sits in one block of memory, so any index is reached at once", "index | o(1) | constant time | contiguous | next to each other | one block | direct access | random access"],
      ["A linked list is a chain of nodes that point to the next one", "node | pointer | points to | next node | reference | chain"],
      ["Finding an item by position in a list means walking to it", "o(n) | walk | traverse | from the start | one by one | sequential"],
      ["Inserting in the middle: arrays shift, lists only change links", "shift | move all | insert | change the link | only change | delete"],
      ["In practice arrays usually win", "cache | usually | most of the time | in practice | default | faster in practice | less memory"],
    ],
    model:
      "An array keeps its items next to each other, so I can jump to any index in constant time. A linked list is a chain of nodes, and each node only knows the next one, so to reach item 500 I have to walk there. Inserting in the middle of an array means shifting everything after it. In a linked list I only change two links, if I am already at that place. In practice I start with an array, because it uses less memory and works well with the processor cache. I would pick a list for a queue where I add and remove at the ends.",
    slip: "Saying that inserting in a linked list is always O(1). First you have to find the place, and that takes O(n).",
    next: "How would you find the middle of a linked list in one pass?",
  },
  {
    id: "stack-vs-queue",
    ask: "What is the difference between a stack and a queue, and where do you meet them in real programs?",
    kind: "explain",
    levels: ["fresher"],
    points: [
      ["Stack: last in, first out", "lifo | last in first out | newest first | pile of plates"],
      ["Queue: first in, first out", "fifo | first in first out | oldest first | waiting line"],
      ["A real use of a stack", "undo | call stack | function calls | back button | brackets | depth first | recursion"],
      ["A real use of a queue", "printer | print jobs | breadth first | bfs | message queue | tasks | scheduling | requests | orders"],
      ["Adding and removing take constant time", "o(1) | constant time"],
    ],
    model:
      "A stack gives back the newest item first, like a pile of plates: last in, first out. A queue gives back the oldest first, like a line at a ticket counter: first in, first out. The undo button uses a stack, because the last change must be undone first. Function calls use a stack as well. A printer uses a queue, so that nobody waits forever. Adding and removing take constant time in both, if they are built well.",
    slip: "Giving only the letters LIFO and FIFO. One real use for each makes the answer complete.",
    next: "How would you build a queue with two stacks?",
  },
  {
    id: "hash-map",
    ask: "How does a hash map work inside?",
    kind: "explain",
    levels: ALL,
    points: [
      ["A hash function turns the key into a place in an array", "hash function | hash of the key | hash code | bucket | index | array"],
      ["Reading and writing take constant time on average", "o(1) | constant time | on average"],
      ["Two keys can land in the same place, and how that is solved", "collision | same bucket | chaining | linked list | open addressing | probing"],
      ["It grows when it gets full", "resize | rehash | load factor | grows | doubles | full | larger array | bigger array | moves everything | copies everything"],
      ["The worst case is slower", "worst case | o(n) | bad hash | slow"],
    ],
    model:
      "A hash map stores pairs of key and value in an array. A hash function turns the key into a number, and that number gives the position in the array, called a bucket. So finding a value takes constant time on average, no matter how many there are. Two keys can land in the same bucket. Then the map keeps a small list there and compares the keys. When too many buckets are used, the map makes a larger array and moves everything over. With a bad hash function all keys fall into one bucket, and reading becomes O(n).",
    slip: "Saying that a hash map keeps the keys sorted. If you need order, use a tree map or sort the keys.",
    next: "Why should you not change an object that you use as a key?",
  },
  {
    id: "big-o",
    ask: "What does Big O tell you, and what does it not tell you?",
    kind: "explain",
    levels: ALL,
    points: [
      ["How the work grows when the input grows", "grows | growth | input size | more data | scales | as n | input gets"],
      ["Two or three common examples", "o(1) | o(n) | o(log n) | o(n log n) | o(n^2) | constant | linear | logarithmic | quadratic"],
      ["Constants are left out, so it is not a time in seconds", "constant factor | ignore | seconds | not the exact | real time | leave out | not how fast"],
      ["It can describe memory too", "memory | space"],
      ["For small inputs a simple solution can be faster", "small input | small n | small list | few items | simple | in practice | measure"],
    ],
    model:
      "Big O says how the work grows when the input grows. If I search a list from the start, twice the items mean twice the work, so that is O(n). Binary search on sorted data needs only one more step when the data doubles, so O(log n). Two nested loops over the same list are O(n²). It does not tell me the time in seconds, because constants are left out. For twenty items the simple version is often faster. I use Big O to avoid something that will explode later, and I measure for the rest. It works for memory in the same way.",
    slip: "Mixing up best, average and worst case. Say which one you mean.",
    next: "What is the complexity of adding an item to the end of a dynamic array?",
  },
  {
    id: "binary-search",
    ask: "Explain binary search. What does it need to work?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["The data must be sorted", "sorted | in order | ordered"],
      ["Look at the middle and throw away half", "middle | half | halve | throw away | left or right | divide"],
      ["O(log n): a million items need about 20 steps", "o(log n) | logarithmic | 20 steps | twenty steps"],
      ["Care with the borders", "off by one | border | boundary | left | infinite loop | low | not found | empty"],
      ["When sorting first is not worth it", "sorting costs | only once | one search | linear search | many searches | unsorted | sort first"],
    ],
    model:
      "Binary search finds a value in sorted data. I look at the middle item. If my value is smaller, I throw away the right half, otherwise the left half, and I repeat. Each step halves the rest, so a million items need about 20 steps, which is O(log n). The mistakes happen at the borders: the loop must also check the last remaining item, and it must stop when the value is not there. If I search only once in unsorted data, sorting first costs more than one simple pass.",
    slip: "Forgetting to say that the data must be sorted. It is the first thing they listen for.",
    next: "How would you find the first of several equal values?",
  },
  {
    id: "bfs-vs-dfs",
    ask: "What is the difference between breadth-first and depth-first search?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["Breadth first goes level by level, with a queue", "level by level | level | queue | neighbours first | layer | nearest first"],
      ["Depth first follows one path to the end, with a stack or recursion", "one path | as deep | deep | stack | recursion | backtrack"],
      ["Breadth first finds the shortest path when all steps cost the same", "shortest path | fewest steps | nearest | shortest"],
      ["Remember visited nodes, or you go in circles", "visited | seen | cycle | circle | infinite | mark"],
      ["Memory: wide graphs against deep ones", "memory | wide | space | deep graph | many neighbours | queue gets long | stack gets deep"],
    ],
    model:
      "Both visit every node of a graph. Breadth first uses a queue and goes level by level: first all direct friends, then their friends. Depth first uses a stack or recursion and follows one path to its end before it goes back. If I want the fewest steps between two people, I use breadth first, because it reaches the nearest ones first. For questions like “is there any way through this maze” or finding cycles, depth first is simple. In a wide graph the queue needs a lot of memory, in a deep one the stack does. In both cases I mark visited nodes, or I walk in circles.",
    slip: "Saying that breadth first always finds the shortest path. With different costs per step you need something like Dijkstra's algorithm.",
    next: "Which one would you use to find two people who are three friendships apart?",
  },
  {
    id: "binary-search-tree",
    ask: "What is a binary search tree, and when does it become slow?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["Smaller values on the left, larger on the right", "smaller & left | less & left | left & right | larger"],
      ["Searching takes O(log n) when the tree is balanced", "o(log n) | balanced | height | logarithmic"],
      ["Sorted input turns it into a chain, and searching takes O(n)", "sorted | chain | linked list | one side | o(n) | skewed | unbalanced"],
      ["Trees that balance themselves", "avl | red black | self balancing | rebalance | rotation | b-tree | b tree"],
      ["It keeps the values in order", "in order | sorted order | inorder | range | next larger"],
    ],
    model:
      "In a binary search tree every node has smaller values on its left and larger values on its right. To find something I go left or right at each node, so a balanced tree with a million values needs about 20 steps. If I insert values that are already sorted, every node goes to the right and the tree becomes a chain. Then searching is as slow as in a list, O(n). Red-black trees and AVL trees avoid that by rotating nodes when one side gets too deep. The advantage over a hash map is that the values stay in order.",
    slip: "Confusing it with any binary tree. The order rule is what makes the search work.",
    next: "How do you print all values in sorted order?",
  },
  {
    id: "merge-vs-quick-sort",
    ask: "Compare merge sort and quicksort.",
    kind: "explain",
    levels: EARLY,
    points: [
      ["Both divide the problem", "divide | split | halves | partition | divide and conquer"],
      ["Merge sort is always O(n log n)", "merge & o(n log n) | always o(n log n) | merge & guaranteed | merge & always"],
      ["Quicksort is O(n log n) on average and O(n²) in the worst case", "o(n^2) | worst case | bad pivot | pivot"],
      ["Merge sort needs extra memory", "extra memory | extra space | o(n) space | additional | in place | temporary array"],
      ["Merge sort is stable: equal items keep their order", "stable | keep their order | equal items | same order"],
    ],
    model:
      "Both divide the list. Merge sort cuts it into halves, sorts them and merges them. That is O(n log n) in every case, and equal items keep their order, but it needs extra memory for merging. For example, if I sort orders by date and then by city, the dates stay in order inside each city, because merge sort is stable. Quicksort picks a pivot, puts smaller items on one side and larger ones on the other, and repeats. It works in place and is very fast in practice, but with a bad pivot it can fall to O(n²). A random pivot makes that very unlikely. In real code I use the sort of the language, which is already a clever mix.",
    slip: "Calling quicksort “the fastest” without a condition. Say what happens with an unlucky pivot.",
    next: "When does it matter that a sort is stable?",
  },
  {
    id: "dynamic-programming",
    ask: "What is dynamic programming? Explain it with a small example.",
    kind: "explain",
    levels: EARLY,
    points: [
      ["A large problem is built from smaller ones", "smaller problems | subproblem | break | smaller | from the previous"],
      ["The same small problems come up again and again", "again and again | overlap | repeated | many times | same subproblem | same calculation"],
      ["So you store the results", "store | save | remember | memo | table | cache"],
      ["Top down or bottom up", "top down | bottom up | recursion | loop | tabulation | memoisation"],
      ["A small example", "stairs | fibonacci | coin | knapsack | for example | path | steps"],
    ],
    model:
      "Dynamic programming means solving a large problem from smaller ones and never solving the same small one twice. Example: how many ways are there to climb ten stairs, one or two at a time? The ways to reach stair ten are the ways to reach stair nine plus the ways to reach stair eight. Plain recursion calculates stair three again and again. If I store each result, every stair is calculated once, and the work falls from exponential to O(n). I can do it top down with a cache, or bottom up with a loop.",
    slip: "Using big words such as “optimal substructure” and then having no example ready.",
    next: "How do you notice that a problem can be solved this way?",
  },
  {
    id: "find-duplicates",
    ask: "How would you find duplicates in a very large list?",
    kind: "explain",
    levels: WORKING,
    points: [
      ["Ask about size, order and memory first", "how large | how big | fit in memory | sorted | ask | depends | clarify"],
      ["A set: fast, but it needs memory", "set | hash | dictionary | o(n)"],
      ["Sorting: slower, but it needs less extra memory", "sort | neighbours | next to each other | o(n log n)"],
      ["Data that does not fit in memory", "chunk | split | files | disk | partition | external | database | batches | spark"],
      ["What to do with the duplicates you find", "keep | remove | report | count | which one | newest | group by"],
    ],
    model:
      "First I would ask how large it is and if it fits in memory. If it does, I go through it once and keep a set of what I have seen. That is O(n) time and needs memory for the set. If memory is short, I sort the list and compare neighbours, which is O(n log n). If it does not fit at all, I split it into files by the hash of each value, so equal values land in the same file, and I check each file alone. In a database I would use GROUP BY with HAVING COUNT(*) above one.",
    slip: "Starting to code before you know the size. The question is really about trade-offs.",
    next: "What changes if “Asha Rao” and “asha rao ” should count as the same?",
  },
];
