import type { Problem } from "./types";

export const medium: readonly Problem[] = [
  {
    id: "longest-without-repeat",
    title: "Longest part without a repeated letter",
    difficulty: "medium",
    about: "Sliding window",
    text: ["You get a text. Find the longest part of it in which no character appears twice, and return its length.", "A part is a piece without gaps: “tag” is a part of “stage”, “sge” is not."],
    rules: ["The text can contain letters, digits, spaces and signs.", "An empty text gives 0."],
    entry: { javascript: "longestPart", python: "longest_part" },
    args: ["text"],
    examples: [
      { input: ["curtain"], output: 7, why: "All letters are different." },
      { input: ["abcabcbb"], output: 3, why: "The longest piece is “abc”." },
    ],
    tests: [
      { input: [""], output: 0 },
      { input: ["bbbbb"], output: 1 },
      { input: ["pwwkew"], output: 3 },
      { input: ["abba"], output: 2 },
      { input: [" "], output: 1 },
      { input: ["dvdf"], output: 3 },
      { input: ["tmmzuxt"], output: 5 },
      { input: ["a b c a"], output: 3 },
    ],
    large: () => ({ input: ["abcdefghijklmnopqrstuvwxyz".repeat(4000) + "0123456789"], output: 36 }),
    hints: [
      "Checking every possible part takes far too long. What can you keep when you move one letter to the right?",
      "Think of a window with a left and a right border and no repeated letters inside. Move the right border. When does the left one have to move?",
      "Remember the last position of each letter. If the new letter is already inside the window, jump with the left border to just behind that position. Never move it back.",
    ],
    solution: {
      idea: "Keep a window without repeats. For each new letter, look up where it was last seen. If that place is inside the window, the window now starts right after it. The answer is the largest window.",
      time: "O(n)",
      space: "O(k), where k is the number of different characters",
      javascript: `function longestPart(text) {
  const lastSeen = new Map();
  let start = 0;
  let best = 0;
  for (let i = 0; i < text.length; i++) {
    const before = lastSeen.get(text[i]);
    if (before !== undefined && before >= start) start = before + 1;
    lastSeen.set(text[i], i);
    best = Math.max(best, i - start + 1);
  }
  return best;
}
`,
      python: `def longest_part(text):
    last_seen = {}
    start = best = 0
    for i, char in enumerate(text):
        if last_seen.get(char, -1) >= start:
            start = last_seen[char] + 1
        last_seen[char] = i
        best = max(best, i - start + 1)
    return best
`,
    },
  },
  {
    id: "group-anagrams",
    title: "Words with the same letters",
    difficulty: "medium",
    about: "Hash maps",
    text: ["Group the words that are made of the same letters, like “listen” and “silent”. Return a list of groups.", "Keep the order: groups appear in the order of their first word, and words inside a group stay in the order of the input."],
    rules: ["Words have only small letters from a to z.", "The same word can appear twice. Keep both."],
    entry: { javascript: "groupWords", python: "group_words" },
    args: ["words"],
    examples: [{ input: [["eat", "tea", "tan", "ate", "nat", "bat"]], output: [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]] }],
    tests: [
      { input: [[]], output: [] },
      { input: [["a"]], output: [["a"]] },
      { input: [["ab", "ba", "ab"]], output: [["ab", "ba", "ab"]] },
      { input: [["abc", "def"]], output: [["abc"], ["def"]] },
      { input: [["listen", "silent", "enlist", "google"]], output: [["listen", "silent", "enlist"], ["google"]] },
      { input: [["aab", "abb", "bab", "baa"]], output: [["aab", "baa"], ["abb", "bab"]] },
    ],
    hints: ["Two words belong together if something about them is equal. What could that be?", "If you sort the letters of “listen” and of “silent”, you get the same text.", "Use the sorted letters as the key of a map. The value is the group."],
    solution: {
      idea: "Give every word a key that is the same for all words with the same letters: its letters in sorted order. A map collects the words for each key. JavaScript maps and Python dictionaries remember the order in which keys were added.",
      time: "O(n · k log k) for n words with k letters",
      space: "O(n · k)",
      javascript: `function groupWords(words) {
  const groups = new Map();
  for (const word of words) {
    const key = [...word].sort().join("");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}
`,
      python: `def group_words(words):
    groups = {}
    for word in words:
        key = "".join(sorted(word))
        groups.setdefault(key, []).append(word)
    return list(groups.values())
`,
    },
  },
  {
    id: "merge-meetings",
    title: "Merge the meetings",
    difficulty: "medium",
    about: "Sorting",
    text: ["You get a list of meetings, each with a start and an end time. Merge the ones that overlap, so that you see when the person is busy. Return the result sorted by start time.", "Meetings that touch are merged too: [1, 3] and [3, 5] become [1, 5]."],
    rules: ["The meetings are not sorted.", "The start is never later than the end."],
    entry: { javascript: "mergeMeetings", python: "merge_meetings" },
    args: ["meetings"],
    examples: [
      { input: [[[9, 11], [10, 12], [14, 15]]], output: [[9, 12], [14, 15]] },
      { input: [[[1, 3], [3, 5]]], output: [[1, 5]] },
    ],
    tests: [
      { input: [[]], output: [] },
      { input: [[[1, 2]]], output: [[1, 2]] },
      { input: [[[1, 10], [2, 3], [4, 5]]], output: [[1, 10]] },
      { input: [[[8, 9], [1, 2], [5, 6]]], output: [[1, 2], [5, 6], [8, 9]] },
      { input: [[[5, 8], [1, 5], [9, 9]]], output: [[1, 8], [9, 9]] },
      { input: [[[2, 6], [1, 3], [8, 10], [10, 12], [15, 18]]], output: [[1, 6], [8, 12], [15, 18]] },
    ],
    hints: ["Comparing every meeting with every other is messy. In which order would you like to see them?", "After sorting by start time, a meeting can only overlap with the last one in your result.", "Careful with a short meeting inside a long one: the new end is the later of the two ends."],
    solution: {
      idea: "Sort by start time. Then go through the list. If the next meeting starts before the last one in the result ends, make that one longer. Otherwise add a new one.",
      time: "O(n log n), because of the sorting",
      space: "O(n)",
      javascript: `function mergeMeetings(meetings) {
  const sorted = [...meetings].sort((a, b) => a[0] - b[0]);
  const result = [];
  for (const [start, end] of sorted) {
    const last = result[result.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else result.push([start, end]);
  }
  return result;
}
`,
      python: `def merge_meetings(meetings):
    result = []
    for start, end in sorted(meetings):
        if result and start <= result[-1][1]:
            result[-1][1] = max(result[-1][1], end)
        else:
            result.append([start, end])
    return result
`,
    },
  },
  {
    id: "count-islands",
    title: "Count the islands",
    difficulty: "medium",
    about: "Grids and graphs",
    text: ["You get a map as a list of rows. 1 is land and 0 is water. An island is land that is connected up, down, left or right. Return the number of islands.", "Corners do not connect."],
    rules: ["All rows have the same length.", "Everything outside the map is water."],
    entry: { javascript: "countIslands", python: "count_islands" },
    args: ["grid"],
    examples: [
      { input: [[[1, 1, 0], [0, 0, 0], [0, 1, 1]]], output: 2 },
      { input: [[[1, 0], [0, 1]]], output: 2, why: "They touch only at a corner." },
    ],
    tests: [
      { input: [[]], output: 0 },
      { input: [[[0, 0], [0, 0]]], output: 0 },
      { input: [[[1]]], output: 1 },
      { input: [[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], output: 1 },
      { input: [[[1, 0, 1, 0, 1]]], output: 3 },
      { input: [[[1], [0], [1], [1]]], output: 2 },
      { input: [[[1, 1, 0, 0, 0], [1, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 1]]], output: 3 },
      { input: [[[1, 1, 1, 0], [0, 0, 1, 0], [1, 1, 1, 0], [1, 0, 0, 1]]], output: 2 },
    ],
    hints: ["Walk over the map field by field. When you find land, how do you make sure that you count this island only once?", "From the first piece of land, visit everything that is connected to it and mark it as seen.", "You can visit with recursion or with a list of fields that you still have to check. Then count how often you had to start."],
    solution: {
      idea: "Go through all fields. When you find land that you have not seen, count one island and flood it: visit all connected land and mark it. The list of open fields makes it safe for very large islands, where recursion could get too deep.",
      time: "O(rows · columns)",
      space: "O(rows · columns)",
      javascript: `function countIslands(grid) {
  const seen = grid.map((row) => row.map(() => false));
  let islands = 0;
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (!grid[y][x] || seen[y][x]) continue;
      islands++;
      const open = [[y, x]];
      seen[y][x] = true;
      while (open.length) {
        const [row, column] = open.pop();
        for (const [r, c] of [[row + 1, column], [row - 1, column], [row, column + 1], [row, column - 1]]) {
          if (grid[r]?.[c] && !seen[r][c]) {
            seen[r][c] = true;
            open.push([r, c]);
          }
        }
      }
    }
  }
  return islands;
}
`,
      python: `def count_islands(grid):
    seen = set()
    islands = 0
    for y, line in enumerate(grid):
        for x, land in enumerate(line):
            if not land or (y, x) in seen:
                continue
            islands += 1
            to_visit = [(y, x)]
            seen.add((y, x))
            while to_visit:
                row, column = to_visit.pop()
                for r, c in ((row + 1, column), (row - 1, column), (row, column + 1), (row, column - 1)):
                    inside = 0 <= r < len(grid) and 0 <= c < len(grid[r])
                    if inside and grid[r][c] and (r, c) not in seen:
                        seen.add((r, c))
                        to_visit.append((r, c))
    return islands
`,
    },
  },
  {
    id: "fewest-coins",
    title: "The fewest coins",
    difficulty: "medium",
    about: "Dynamic programming",
    text: ["You have coins of certain values, as many of each as you like. Return the smallest number of coins that adds up exactly to the amount. If it is not possible, return -1."],
    rules: ["The amount can be 0. Then you need 0 coins.", "Coin values are positive whole numbers, in any order."],
    entry: { javascript: "fewestCoins", python: "fewest_coins" },
    args: ["coins", "amount"],
    examples: [
      { input: [[1, 2, 5], 11], output: 3, why: "The coins are 5, 5 and 1." },
      { input: [[2], 3], output: -1 },
    ],
    tests: [
      { input: [[1], 0], output: 0 },
      { input: [[1], 2], output: 2 },
      { input: [[1, 3, 4], 6], output: 2 },
      { input: [[5, 10], 3], output: -1 },
      { input: [[10, 1, 5], 27], output: 5 },
      { input: [[186, 419, 83, 408], 6249], output: 20 },
      { input: [[7, 5], 24], output: 4 },
    ],
    hints: [
      "Always taking the largest coin is tempting. Try it with the coins 1, 3, 4 and the amount 6.",
      "If the last coin you add is a 4, the rest is the answer for the amount minus 4. You have solved a smaller problem before.",
      "Make a list with the answer for every amount from 0 up. For each amount, try every coin as the last one.",
    ],
    solution: {
      idea: "The best answer for an amount is one coin more than the best answer for the amount without that coin. Fill a list from 0 upwards, so that the smaller answers are always ready.",
      time: "O(amount · number of coins)",
      space: "O(amount)",
      javascript: `function fewestCoins(coins, amount) {
  const best = Array(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let sum = 1; sum <= amount; sum++) {
    for (const coin of coins) {
      if (coin <= sum) best[sum] = Math.min(best[sum], best[sum - coin] + 1);
    }
  }
  return best[amount] === Infinity ? -1 : best[amount];
}
`,
      python: `def fewest_coins(coins, amount):
    best = [0] + [float("inf")] * amount
    for total in range(1, amount + 1):
        for coin in coins:
            if coin <= total:
                best[total] = min(best[total], best[total - coin] + 1)
    return -1 if best[amount] == float("inf") else best[amount]
`,
    },
  },
];
