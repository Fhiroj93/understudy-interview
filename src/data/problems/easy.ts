import type { Problem } from "./types";

export const easy: readonly Problem[] = [
  {
    id: "two-numbers",
    title: "Two numbers that add up",
    difficulty: "easy",
    about: "Lists and hash maps",
    text: ["You get a list of whole numbers and a target. Find the two numbers that add up to the target, and return their positions, the smaller position first.", "You may not use the same position twice."],
    rules: ["There is always exactly one answer.", "Positions start at 0.", "Numbers can be negative, and the list is not sorted."],
    entry: { javascript: "twoNumbers", python: "two_numbers" },
    args: ["numbers", "target"],
    examples: [
      { input: [[4, 9, 1, 7], 11], output: [0, 3], why: "4 and 7 add up to 11." },
      { input: [[3, 3], 6], output: [0, 1] },
    ],
    tests: [
      { input: [[1, 2, 3, 4], 7], output: [2, 3] },
      { input: [[-5, 10, 3, 8], 5], output: [0, 1] },
      { input: [[0, 4, 3, 0], 0], output: [0, 3] },
      { input: [[-1, -2, -3, -4], -7], output: [2, 3] },
      { input: [[5, 75, 25], 100], output: [1, 2] },
      { input: [[2, 5, 1, 7, 5], 10], output: [1, 4] },
    ],
    large: () => ({ input: [Array.from({ length: 120_000 }, (_, i) => i * 2 + 1).concat([400_000, 600_000]), 1_000_000], output: [120_000, 120_001] }),
    hints: [
      "The simple way is two loops: compare every pair. It works, but it is slow for long lists. What do you look for again and again in the inner loop?",
      "For each number you know exactly which partner it needs: target minus the number.",
      "Remember the numbers you have already seen in a map, with their positions. Then finding the partner takes one step.",
    ],
    solution: {
      idea: "Go through the list once. For each number, ask the map if its partner was already there. If not, put the number into the map with its position.",
      time: "O(n)",
      space: "O(n)",
      javascript: `function twoNumbers(numbers, target) {
  const seen = new Map();
  for (let i = 0; i < numbers.length; i++) {
    const partner = target - numbers[i];
    if (seen.has(partner)) return [seen.get(partner), i];
    seen.set(numbers[i], i);
  }
}
`,
      python: `def two_numbers(numbers, target):
    seen = {}
    for i, number in enumerate(numbers):
        partner = target - number
        if partner in seen:
            return [seen[partner], i]
        seen[number] = i
`,
    },
  },
  {
    id: "matching-brackets",
    title: "Matching brackets",
    difficulty: "easy",
    about: "Stacks",
    text: ["You get a text that contains only the characters ( ) [ ] { }. Return true if every bracket is closed by the right kind of bracket in the right order, otherwise false."],
    rules: ["An empty text is fine, so return true.", "The text can be long."],
    entry: { javascript: "isBalanced", python: "is_balanced" },
    args: ["text"],
    examples: [
      { input: ["([]{})"], output: true },
      { input: ["([)]"], output: false, why: "The round bracket closes before the square one." },
    ],
    tests: [
      { input: [""], output: true },
      { input: ["("], output: false },
      { input: ["]"], output: false },
      { input: ["()[]{}"], output: true },
      { input: ["(((())))"], output: true },
      { input: ["(]"], output: false },
      { input: ["{[()]}("], output: false },
      { input: ["){"], output: false },
    ],
    hints: [
      "Counting is not enough. ([)] has equal numbers and is still wrong.",
      "When you meet a closing bracket, which opening bracket must it match? The last one that is still open.",
      "Put opening brackets on a stack. A closing bracket must match the top of the stack. At the end the stack must be empty.",
    ],
    solution: {
      idea: "The last bracket that was opened must be the first one that is closed. That is what a stack does. Three things can go wrong: a closing bracket with an empty stack, a wrong kind, and something left at the end.",
      time: "O(n)",
      space: "O(n)",
      javascript: `function isBalanced(text) {
  const partner = { ")": "(", "]": "[", "}": "{" };
  const open = [];
  for (const char of text) {
    if (!(char in partner)) open.push(char);
    else if (open.pop() !== partner[char]) return false;
  }
  return open.length === 0;
}
`,
      python: `def is_balanced(text):
    partner = {")": "(", "]": "[", "}": "{"}
    opened = []
    for char in text:
        if char not in partner:
            opened.append(char)
        elif not opened or opened.pop() != partner[char]:
            return False
    return not opened
`,
    },
  },
  {
    id: "reverse-words",
    title: "Reverse the words",
    difficulty: "easy",
    about: "Text",
    text: ["You get a sentence. Return it with the words in the opposite order. The letters inside each word stay as they are.", "Words are separated by one or more spaces. In your answer there is exactly one space between words, and none at the start or the end."],
    rules: ["A sentence without words gives an empty text."],
    entry: { javascript: "reverseWords", python: "reverse_words" },
    args: ["sentence"],
    examples: [
      { input: ["the stage is ready"], output: "ready is stage the" },
      { input: ["  hello   world "], output: "world hello" },
    ],
    tests: [
      { input: ["one"], output: "one" },
      { input: [""], output: "" },
      { input: ["     "], output: "" },
      { input: ["a b c d"], output: "d c b a" },
      { input: ["Pune  is   nice"], output: "nice is Pune" },
      { input: ["keep, the comma!"], output: "comma! the keep," },
    ],
    hints: [
      "Cut the sentence into words first. What happens when there are two spaces next to each other?",
      "Remove empty pieces, turn the list around, and join it with one space.",
    ],
    solution: {
      idea: "Split at spaces, throw away the empty pieces, reverse the list and join it again. Interviewers often ask next: can you do it without the built-in functions, with two positions that move through the text?",
      time: "O(n)",
      space: "O(n)",
      javascript: `function reverseWords(sentence) {
  return sentence
    .split(" ")
    .filter((word) => word !== "")
    .reverse()
    .join(" ");
}
`,
      python: `def reverse_words(sentence):
    # split() without an argument already ignores extra spaces.
    return " ".join(reversed(sentence.split()))
`,
    },
  },
  {
    id: "first-single-letter",
    title: "The first letter that appears once",
    difficulty: "easy",
    about: "Counting",
    text: ["Return the position of the first letter in a word that appears only once. If there is no such letter, return -1."],
    rules: ["The word has only small letters from a to z.", "Positions start at 0."],
    entry: { javascript: "firstSingle", python: "first_single" },
    args: ["word"],
    examples: [
      { input: ["swiss"], output: 1, why: "s appears three times, w only once." },
      { input: ["noon"], output: -1 },
    ],
    tests: [
      { input: [""], output: -1 },
      { input: ["a"], output: 0 },
      { input: ["aabbc"], output: 4 },
      { input: ["abcabc"], output: -1 },
      { input: ["understudy"], output: 1 },
      { input: ["zz"], output: -1 },
    ],
    hints: ["You cannot know if a letter is single before you have seen the whole word.", "So go through the word twice. The first time you count. What do you do the second time?"],
    solution: {
      idea: "First pass: count every letter. Second pass: return the first position whose letter has the count one.",
      time: "O(n)",
      space: "O(1), because there are only 26 letters",
      javascript: `function firstSingle(word) {
  const count = new Map();
  for (const letter of word) count.set(letter, (count.get(letter) ?? 0) + 1);
  for (let i = 0; i < word.length; i++) {
    if (count.get(word[i]) === 1) return i;
  }
  return -1;
}
`,
      python: `from collections import Counter

def first_single(word):
    count = Counter(word)
    for i, letter in enumerate(word):
        if count[letter] == 1:
            return i
    return -1
`,
    },
  },
  {
    id: "merge-sorted-lists",
    title: "Merge two sorted lists",
    difficulty: "easy",
    about: "Two pointers",
    text: ["You get two lists of numbers. Both are already sorted from small to large. Return one sorted list with all the numbers.", "Do it without sorting again. Interviewers ask for this because it is the heart of merge sort."],
    rules: ["Either list can be empty.", "Numbers can appear more than once. Keep all of them."],
    entry: { javascript: "mergeLists", python: "merge_lists" },
    args: ["a", "b"],
    examples: [{ input: [[1, 4, 9], [2, 4, 10]], output: [1, 2, 4, 4, 9, 10] }],
    tests: [
      { input: [[], []], output: [] },
      { input: [[1], []], output: [1] },
      { input: [[], [2, 3]], output: [2, 3] },
      { input: [[1, 2, 3], [4, 5, 6]], output: [1, 2, 3, 4, 5, 6] },
      { input: [[5], [1, 2, 8]], output: [1, 2, 5, 8] },
      { input: [[-3, -1, 100], [-2, 0, 11]], output: [-3, -2, -1, 0, 11, 100] },
      { input: [[2, 2], [2]], output: [2, 2, 2] },
    ],
    hints: ["Put a finger on the first number of each list. Which of the two numbers goes into the result first?", "Move only the finger whose number you took. What do you do when one list is finished?"],
    solution: {
      idea: "Compare the two front numbers, take the smaller one and move forward in that list. When one list is empty, add the rest of the other.",
      time: "O(n + m)",
      space: "O(n + m) for the result",
      javascript: `function mergeLists(a, b) {
  const result = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) result.push(a[i++]);
    else result.push(b[j++]);
  }
  return result.concat(a.slice(i), b.slice(j));
}
`,
      python: `def merge_lists(a, b):
    result = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            result.append(a[i])
            i += 1
        else:
            result.append(b[j])
            j += 1
    return result + a[i:] + b[j:]
`,
    },
  },
  {
    id: "best-day-to-sell",
    title: "Buy low, sell high",
    difficulty: "easy",
    about: "One pass",
    text: ["You get the price of a share on each day. You may buy once and sell once, on a later day. Return the highest profit you can make.", "If every possible sale would lose money, return 0."],
    rules: ["You must buy before you sell.", "The list can be empty."],
    entry: { javascript: "bestProfit", python: "best_profit" },
    args: ["prices"],
    examples: [
      { input: [[7, 1, 5, 3, 6, 4]], output: 5, why: "Buy at 1, sell at 6." },
      { input: [[7, 6, 4, 3]], output: 0 },
    ],
    tests: [
      { input: [[]], output: 0 },
      { input: [[5]], output: 0 },
      { input: [[1, 2]], output: 1 },
      { input: [[2, 9, 1, 5]], output: 7 },
      { input: [[3, 3, 3]], output: 0 },
      { input: [[10, 2, 8, 1, 6]], output: 6 },
    ],
    large: () => ({ input: [Array.from({ length: 120_000 }, (_, i) => 200_000 - i).concat([190_000])], output: 109_999 }),
    hints: ["The largest price minus the smallest price is wrong. Why?", "Imagine that you sell today. Which day would have been the best day to buy?", "Walk through the days once and remember the lowest price so far."],
    solution: {
      idea: "For each day, the best profit when you sell on that day is today's price minus the lowest price before it. Keep that lowest price while you walk, and remember the best profit.",
      time: "O(n)",
      space: "O(1)",
      javascript: `function bestProfit(prices) {
  let lowest = Infinity;
  let best = 0;
  for (const price of prices) {
    lowest = Math.min(lowest, price);
    best = Math.max(best, price - lowest);
  }
  return best;
}
`,
      python: `def best_profit(prices):
    lowest = float("inf")
    best = 0
    for price in prices:
        lowest = min(lowest, price)
        best = max(best, price - lowest)
    return best
`,
    },
  },
  {
    id: "first-position",
    title: "First position in a sorted list",
    difficulty: "easy",
    about: "Binary search",
    text: ["You get a list of numbers, sorted from small to large, and a number to look for. Return the first position of that number, or -1 if it is not there.", "The list can be very long, so looking at every item is too slow. Use binary search."],
    rules: ["The number can appear many times.", "Positions start at 0."],
    entry: { javascript: "firstPosition", python: "first_position" },
    args: ["numbers", "wanted"],
    examples: [
      { input: [[1, 3, 3, 3, 8], 3], output: 1 },
      { input: [[1, 3, 8], 5], output: -1 },
    ],
    tests: [
      { input: [[], 4], output: -1 },
      { input: [[4], 4], output: 0 },
      { input: [[4], 5], output: -1 },
      { input: [[2, 2, 2, 2], 2], output: 0 },
      { input: [[1, 2, 3, 4, 5], 5], output: 4 },
      { input: [[1, 2, 3, 4, 5], 1], output: 0 },
      { input: [[-9, -4, 0, 0, 7], 0], output: 2 },
      { input: [[1, 2, 3], 0], output: -1 },
    ],
    hints: ["Normal binary search stops when it finds the number. Here it may stop in the middle of many equal ones.", "When the middle is equal to the number, there may be another one on the left. So do not stop, go on in the left half.", "Keep two borders, low and high. When they meet, check if the number is really there."],
    solution: {
      idea: "Search for the first place where the value is not smaller than the wanted number. When the loop ends, that place is either the first match or proof that there is none.",
      time: "O(log n)",
      space: "O(1)",
      javascript: `function firstPosition(numbers, wanted) {
  let low = 0;
  let high = numbers.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (numbers[middle] < wanted) low = middle + 1;
    else high = middle;
  }
  return numbers[low] === wanted ? low : -1;
}
`,
      python: `def first_position(numbers, wanted):
    low, high = 0, len(numbers)
    while low < high:
        middle = (low + high) // 2
        if numbers[middle] < wanted:
            low = middle + 1
        else:
            high = middle
    if low < len(numbers) and numbers[low] == wanted:
        return low
    return -1
`,
    },
  },
];
