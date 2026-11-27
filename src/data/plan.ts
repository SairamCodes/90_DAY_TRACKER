import { PlanDay, PlanTask } from '../types';
import { PATTERNS } from './patterns';

interface RawDayEntry {
  day: number;
  dateLabel: string;
  pattern: string;
  rawProblems: string;
}

const RAW_PLAN: RawDayEntry[] = [
  { day: 1, dateLabel: '28 Nov', pattern: 'Arrays and Hashing', rawProblems: 'Two Sum; Contains Duplicate; Valid Anagram; Majority Element' },
  { day: 2, dateLabel: '29 Nov', pattern: 'Arrays and Hashing', rawProblems: 'Single Number; Intersection of Two Arrays; Happy Number; Isomorphic Strings' },
  { day: 3, dateLabel: '30 Nov', pattern: 'Arrays and Hashing', rawProblems: 'Group Anagrams; Top K Frequent Elements; Product of Array Except Self; Longest Consecutive Sequence' },
  { day: 4, dateLabel: '1 Dec', pattern: 'Arrays and Hashing', rawProblems: 'Encode and Decode Strings; Valid Sudoku; Subarray Sum Equals K; 4Sum II; Sort Characters by Frequency' },
  { day: 5, dateLabel: '2 Dec', pattern: 'Arrays and Hashing', rawProblems: 'REVIEW: REDO; First Missing Positive; Max Points on a Line' },

  { day: 6, dateLabel: '3 Dec', pattern: 'Prefix Sum', rawProblems: 'Running Sum of 1d Array; Find Pivot Index; Range Sum Query Immutable; Find the Middle Index in Array; Minimum Value to Get Positive Step by Step Sum' },
  { day: 7, dateLabel: '4 Dec', pattern: 'Prefix Sum', rawProblems: 'Subarray Sum Equals K; Continuous Subarray Sum; Subarray Sums Divisible by K; Contiguous Array' },
  { day: 8, dateLabel: '5 Dec', pattern: 'Prefix Sum', rawProblems: 'Range Sum Query 2D Immutable; Product of Array Except Self; Binary Subarrays With Sum; Make Sum Divisible by P' },
  { day: 9, dateLabel: '6 Dec', pattern: 'Prefix Sum', rawProblems: 'REVIEW: Maximum Size Subarray Sum Equals k; Count Number of Nice Subarrays; Maximum Sum of 3 Non-Overlapping Subarrays' },

  { day: 10, dateLabel: '7 Dec', pattern: 'Two Pointers', rawProblems: 'Valid Palindrome; Merge Sorted Array; Remove Duplicates from Sorted Array; Move Zeroes; Squares of a Sorted Array' },
  { day: 11, dateLabel: '8 Dec', pattern: 'Two Pointers', rawProblems: 'Reverse String; Remove Element; Two Sum II; 3Sum' },
  { day: 12, dateLabel: '9 Dec', pattern: 'Two Pointers', rawProblems: '3Sum Closest; Container With Most Water; Sort Colors; Remove Duplicates from Sorted Array II' },
  { day: 13, dateLabel: '10 Dec', pattern: 'Two Pointers', rawProblems: 'REVIEW: Next Permutation; Boats to Save People; Partition Labels; Trapping Rain Water' },

  { day: 14, dateLabel: '11 Dec', pattern: 'Sliding Window', rawProblems: 'Maximum Average Subarray I; Best Time to Buy and Sell Stock; Contains Duplicate II; Minimum Difference Between Highest and Lowest of K Scores' },
  { day: 15, dateLabel: '12 Dec', pattern: 'Sliding Window', rawProblems: 'Longest Substring Without Repeating Characters; Longest Repeating Character Replacement; Permutation in String; Find All Anagrams in a String' },
  { day: 16, dateLabel: '13 Dec', pattern: 'Sliding Window', rawProblems: 'Minimum Size Subarray Sum; Max Consecutive Ones III; Fruit Into Baskets; Longest Subarray of 1s After Deleting One Element' },
  { day: 17, dateLabel: '14 Dec', pattern: 'Sliding Window', rawProblems: 'REVIEW: Grumpy Bookstore Owner; Subarray Product Less Than K; Minimum Window Substring; Sliding Window Maximum' },

  { day: 18, dateLabel: '15 Dec', pattern: 'Stack and Monotonic Stack', rawProblems: 'Valid Parentheses; Min Stack; Baseball Game; Implement Queue using Stacks' },
  { day: 19, dateLabel: '16 Dec', pattern: 'Stack and Monotonic Stack', rawProblems: 'Next Greater Element I; Remove All Adjacent Duplicates in String; Backspace String Compare; Daily Temperatures' },
  { day: 20, dateLabel: '17 Dec', pattern: 'Stack and Monotonic Stack', rawProblems: 'Evaluate Reverse Polish Notation; Generate Parentheses; Next Greater Element II; Car Fleet' },
  { day: 21, dateLabel: '18 Dec', pattern: 'Stack and Monotonic Stack', rawProblems: 'Asteroid Collision; Decode String; Online Stock Span; Remove K Digits; Simplify Path' },
  { day: 22, dateLabel: '19 Dec', pattern: 'Stack and Monotonic Stack', rawProblems: 'REVIEW: Largest Rectangle in Histogram; Maximal Rectangle; Basic Calculator; REDO' },

  { day: 23, dateLabel: '20 Dec', pattern: 'Binary Search', rawProblems: 'Binary Search; Search Insert Position; Sqrt(x); First Bad Version; Guess Number Higher or Lower; Valid Perfect Square' },
  { day: 24, dateLabel: '21 Dec', pattern: 'Binary Search', rawProblems: 'Search in Rotated Sorted Array; Find Minimum in Rotated Sorted Array; Find First and Last Position of Element in Sorted Array; Koko Eating Bananas' },
  { day: 25, dateLabel: '22 Dec', pattern: 'Binary Search', rawProblems: 'Search a 2D Matrix; Time Based Key-Value Store; Capacity to Ship Packages Within D Days; Find Peak Element' },
  { day: 26, dateLabel: '23 Dec', pattern: 'Binary Search', rawProblems: 'Split Array Largest Sum; Magnetic Force Between Two Balls; Minimize Max Distance to Gas Station' },
  { day: 27, dateLabel: '24 Dec', pattern: 'Binary Search', rawProblems: 'REVIEW: Median of Two Sorted Arrays; Find in Mountain Array; REDO' },

  { day: 28, dateLabel: '25 Dec', pattern: 'Linked List', rawProblems: 'Reverse Linked List; Merge Two Sorted Lists; Linked List Cycle; Middle of the Linked List; Remove Duplicates from Sorted List' },
  { day: 29, dateLabel: '26 Dec', pattern: 'Linked List', rawProblems: 'Palindrome Linked List; Intersection of Two Linked Lists; Remove Linked List Elements; Remove Nth Node From End of List' },
  { day: 30, dateLabel: '27 Dec', pattern: 'Linked List', rawProblems: 'Reorder List; Add Two Numbers; Copy List with Random Pointer; Linked List Cycle II; Sort List' },
  { day: 31, dateLabel: '28 Dec', pattern: 'Linked List', rawProblems: 'REVIEW: Odd Even Linked List; Swap Nodes in Pairs; Rotate List; LRU Cache; Reverse Nodes in k-Group; Merge k Sorted Lists' },

  { day: 32, dateLabel: '29 Dec', pattern: 'Trees and BST', rawProblems: 'Maximum Depth of Binary Tree; Invert Binary Tree; Same Tree; Symmetric Tree; Diameter of Binary Tree' },
  { day: 33, dateLabel: '30 Dec', pattern: 'Trees and BST', rawProblems: 'Balanced Binary Tree; Subtree of Another Tree; Path Sum; Lowest Common Ancestor of a BST; Merge Two Binary Trees' },
  { day: 34, dateLabel: '31 Dec', pattern: 'Trees and BST', rawProblems: 'Binary Tree Level Order Traversal; Validate Binary Search Tree; Kth Smallest Element in a BST; Binary Tree Right Side View' },
  { day: 35, dateLabel: '1 Jan', pattern: 'Trees and BST', rawProblems: 'Construct Binary Tree from Preorder and Inorder Traversal; Count Good Nodes in Binary Tree; Lowest Common Ancestor of a Binary Tree; Path Sum II' },
  { day: 36, dateLabel: '2 Jan', pattern: 'Trees and BST', rawProblems: 'Flatten Binary Tree to Linked List; House Robber III; Serialize and Deserialize Binary Tree; Binary Tree Zigzag Level Order Traversal' },
  { day: 37, dateLabel: '3 Jan', pattern: 'Trees and BST', rawProblems: 'REVIEW: Binary Tree Maximum Path Sum; Recover Binary Search Tree; Vertical Order Traversal of a Binary Tree; REDO' },

  { day: 38, dateLabel: '4 Jan', pattern: 'Heap and Priority Queue', rawProblems: 'Kth Largest Element in a Stream; Last Stone Weight; Kth Largest Element in an Array; Top K Frequent Elements' },
  { day: 39, dateLabel: '5 Jan', pattern: 'Heap and Priority Queue', rawProblems: 'K Closest Points to Origin; Task Scheduler; Reorganize String; Find K Pairs with Smallest Sums; Meeting Rooms II' },
  { day: 40, dateLabel: '6 Jan', pattern: 'Heap and Priority Queue', rawProblems: 'REVIEW: Car Pooling; Furthest Building You Can Reach; Design Twitter; Find Median from Data Stream; Merge k Sorted Lists' },

  { day: 41, dateLabel: '7 Jan', pattern: 'Backtracking', rawProblems: 'Subsets; Subsets II; Permutations; Permutations II; Letter Case Permutation' },
  { day: 42, dateLabel: '8 Jan', pattern: 'Backtracking', rawProblems: 'Combination Sum; Combination Sum II; Combinations; Letter Combinations of a Phone Number' },
  { day: 43, dateLabel: '9 Jan', pattern: 'Backtracking', rawProblems: 'Generate Parentheses; Palindrome Partitioning; Word Search; Restore IP Addresses; Partition to K Equal Sum Subsets' },
  { day: 44, dateLabel: '10 Jan', pattern: 'Backtracking', rawProblems: 'REVIEW: N-Queens; Sudoku Solver; Word Search II; REDO' },

  { day: 45, dateLabel: '11 Jan', pattern: 'Graphs BFS DFS Union Find', rawProblems: 'Flood Fill; Find if Path Exists in Graph; Island Perimeter; Employee Importance; Number of Islands' },
  { day: 46, dateLabel: '12 Jan', pattern: 'Graphs BFS DFS Union Find', rawProblems: 'Max Area of Island; Clone Graph; Rotting Oranges; Pacific Atlantic Water Flow' },
  { day: 47, dateLabel: '13 Jan', pattern: 'Graphs BFS DFS Union Find', rawProblems: 'Surrounded Regions; Walls and Gates; Number of Provinces; Redundant Connection' },
  { day: 48, dateLabel: '14 Jan', pattern: 'Graphs BFS DFS Union Find', rawProblems: 'Number of Connected Components in an Undirected Graph; Graph Valid Tree; Word Ladder; 01 Matrix; Shortest Path in Binary Matrix' },
  { day: 49, dateLabel: '15 Jan', pattern: 'Graphs BFS DFS Union Find', rawProblems: 'Find the Town Judge; Making A Large Island; Bus Routes' },
  { day: 50, dateLabel: '16 Jan', pattern: 'Graphs BFS DFS Union Find', rawProblems: 'REVIEW: Word Ladder II; Swim in Rising Water; REDO' },

  { day: 51, dateLabel: '17 Jan', pattern: 'Topological Sort and Shortest Paths', rawProblems: 'Course Schedule; Course Schedule II; Find Eventual Safe States; Alien Dictionary' },
  { day: 52, dateLabel: '18 Jan', pattern: 'Topological Sort and Shortest Paths', rawProblems: 'Network Delay Time; Cheapest Flights Within K Stops; Path With Minimum Effort; Path with Maximum Probability' },
  { day: 53, dateLabel: '19 Jan', pattern: 'Topological Sort and Shortest Paths', rawProblems: 'Minimum Height Trees; Parallel Courses; Min Cost to Connect All Points' },
  { day: 54, dateLabel: '20 Jan', pattern: 'Topological Sort and Shortest Paths', rawProblems: 'REVIEW: Reconstruct Itinerary; Critical Connections in a Network; REDO' },

  { day: 55, dateLabel: '21 Jan', pattern: 'DP 1D', rawProblems: 'Climbing Stairs; Min Cost Climbing Stairs; Fibonacci Number; N-th Tribonacci Number; House Robber' },
  { day: 56, dateLabel: '22 Jan', pattern: 'DP 1D', rawProblems: 'House Robber II; Longest Palindromic Substring; Palindromic Substrings; Decode Ways' },
  { day: 57, dateLabel: '23 Jan', pattern: 'DP 1D', rawProblems: 'Coin Change; Coin Change II; Maximum Product Subarray; Word Break' },
  { day: 58, dateLabel: '24 Jan', pattern: 'DP 1D', rawProblems: 'Longest Increasing Subsequence; Maximum Subarray; Jump Game; Jump Game II; Perfect Squares' },
  { day: 59, dateLabel: '25 Jan', pattern: 'DP 1D', rawProblems: "Partition Equal Subset Sum; Pascal's Triangle; Best Time to Buy and Sell Stock" },
  { day: 60, dateLabel: '26 Jan', pattern: 'DP 1D', rawProblems: 'REVIEW: Burst Balloons; Longest Valid Parentheses; Russian Doll Envelopes; REDO' },

  { day: 61, dateLabel: '27 Jan', pattern: 'DP 2D and Strings', rawProblems: 'Unique Paths; Unique Paths II; Minimum Path Sum; Is Subsequence' },
  { day: 62, dateLabel: '28 Jan', pattern: 'DP 2D and Strings', rawProblems: 'Longest Common Subsequence; Edit Distance; Target Sum; Triangle' },
  { day: 63, dateLabel: '29 Jan', pattern: 'DP 2D and Strings', rawProblems: 'Interleaving String; Best Time to Buy and Sell Stock with Cooldown; Maximal Square; Longest Palindromic Subsequence' },
  { day: 64, dateLabel: '30 Jan', pattern: 'DP 2D and Strings', rawProblems: 'Last Stone Weight II; Ones and Zeroes; Distinct Subsequences' },
  { day: 65, dateLabel: '31 Jan', pattern: 'DP 2D and Strings', rawProblems: 'Regular Expression Matching; Wildcard Matching; Longest Increasing Path in a Matrix' },
  { day: 66, dateLabel: '1 Feb', pattern: 'DP 2D and Strings', rawProblems: 'REVIEW: Cherry Pickup; Palindrome Partitioning II; Best Time to Buy and Sell Stock IV; REDO' },

  { day: 67, dateLabel: '2 Feb', pattern: 'Greedy', rawProblems: 'Assign Cookies; Lemonade Change; Best Time to Buy and Sell Stock II; Valid Palindrome II' },
  { day: 68, dateLabel: '3 Feb', pattern: 'Greedy', rawProblems: 'Gas Station; Hand of Straights; Merge Triplets to Form Target Triplet; Valid Parenthesis String' },
  { day: 69, dateLabel: '4 Feb', pattern: 'Greedy', rawProblems: 'Queue Reconstruction by Height; Non-overlapping Intervals; Minimum Number of Arrows to Burst Balloons' },
  { day: 70, dateLabel: '5 Feb', pattern: 'Greedy', rawProblems: 'REVIEW: Candy; Create Maximum Number; Minimum Number of Refueling Stops; REDO' },

  { day: 71, dateLabel: '6 Feb', pattern: 'Intervals', rawProblems: 'Meeting Rooms; Summary Ranges; Merge Intervals; Insert Interval' },
  { day: 72, dateLabel: '7 Feb', pattern: 'Intervals', rawProblems: 'Interval List Intersections; My Calendar I; Meeting Rooms II (revisit without notes)' },
  { day: 73, dateLabel: '8 Feb', pattern: 'Intervals', rawProblems: 'REVIEW: Minimum Interval to Include Each Query; Employee Free Time; Data Stream as Disjoint Intervals' },

  { day: 74, dateLabel: '9 Feb', pattern: 'Tries', rawProblems: 'Implement Trie; Design Add and Search Words Data Structure; Replace Words' },
  { day: 75, dateLabel: '10 Feb', pattern: 'Tries', rawProblems: 'Map Sum Pairs; Longest Word in Dictionary; Search Suggestions System; Maximum XOR of Two Numbers in an Array' },
  { day: 76, dateLabel: '11 Feb', pattern: 'Tries', rawProblems: 'REVIEW: Word Search II; Palindrome Pairs; Concatenated Words' },

  { day: 77, dateLabel: '12 Feb', pattern: 'Bit Manipulation and Math', rawProblems: 'Single Number; Number of 1 Bits; Counting Bits; Reverse Bits; Missing Number; Power of Two; Hamming Distance' },
  { day: 78, dateLabel: '13 Feb', pattern: 'Bit Manipulation and Math', rawProblems: 'Sum of Two Integers; Single Number II; Bitwise AND of Numbers Range; Pow(x, n)' },
  { day: 79, dateLabel: '14 Feb', pattern: 'Bit Manipulation and Math', rawProblems: 'Reverse Integer; Rotate Image; Spiral Matrix; Set Matrix Zeroes' },
  { day: 80, dateLabel: '15 Feb', pattern: 'Bit Manipulation and Math', rawProblems: 'REVIEW: Single Number III; REDO' },
];

const BUFFER_PATTERN_GROUPS: string[][] = [
  ['Arrays and Hashing', 'Prefix Sum'],
  ['Two Pointers', 'Sliding Window'],
  ['Stack and Monotonic Stack', 'Binary Search'],
  ['Linked List', 'Trees and BST'],
  ['Heap and Priority Queue', 'Backtracking'],
  ['Graphs BFS DFS Union Find', 'Topological Sort and Shortest Paths'],
  ['DP 1D', 'DP 2D and Strings'],
  ['Greedy', 'Intervals'],
  ['Tries', 'Bit Manipulation and Math'],
  [], // Day 90: Final weakest-pattern gauntlet
];

function buildBufferDays(): PlanDay[] {
  const days: PlanDay[] = [];
  for (let i = 0; i < 10; i++) {
    const dayNum = 81 + i;
    const dateLabel = `${16 + i} Feb`;
    const assignedPatterns = BUFFER_PATTERN_GROUPS[i] ?? [];
    const tasks: PlanTask[] = [
      {
        id: `d${dayNum}-0`,
        name: 'Catch-up: Finish any missed or incomplete days',
        type: 'buffer',
        day: dayNum,
        pattern: 'Buffer and Revision',
      },
    ];

    if (assignedPatterns.length > 0) {
      assignedPatterns.forEach((patName, idx) => {
        const meta = PATTERNS.find((p) => p.name === patName);
        const hardest = meta ? meta.hardestProblem : patName;
        tasks.push({
          id: `d${dayNum}-${idx + 1}`,
          name: `Blank-screen revise (${patName}): ${hardest}`,
          type: 'buffer',
          day: dayNum,
          pattern: 'Buffer and Revision',
          suggestedPattern: patName,
        });
      });
    } else {
      tasks.push({
        id: `d${dayNum}-1`,
        name: 'Final Gauntlet: Re-solve 1 hardest problem from each of your 3 weakest patterns',
        type: 'buffer',
        day: dayNum,
        pattern: 'Buffer and Revision',
      });
    }

    days.push({
      day: dayNum,
      dateLabel,
      pattern: 'Buffer and Revision',
      isReview: false,
      isBuffer: true,
      tasks,
      bufferPatterns: assignedPatterns,
    });
  }
  return days;
}

const SLUG_OVERRIDES: Record<string, string> = {
  'Sqrt(x)': 'sqrtx',
  'Pow(x, n)': 'powx-n',
  'Two Sum II': 'two-sum-ii-input-array-is-sorted',
  "Pascal's Triangle": 'pascals-triangle',
  'Find First and Last Position of Element in Sorted Array': 'find-first-and-last-position-of-element-in-sorted-array',
  'Fruit Into Baskets': 'fruit-into-baskets',
  'Min Cost to Connect All Points': 'min-cost-to-connect-all-points',
  'Minimum Number of Arrows to Burst Balloons': 'minimum-number-of-arrows-to-burst-balloons',
  'Non-overlapping Intervals': 'non-overlapping-intervals',
  'Construct Binary Tree from Preorder and Inorder Traversal': 'construct-binary-tree-from-preorder-and-inorder-traversal',
  'Count Good Nodes in Binary Tree': 'count-good-nodes-in-binary-tree',
  'Vertical Order Traversal of a Binary Tree': 'vertical-order-traversal-of-a-binary-tree',
  'Lowest Common Ancestor of a BST': 'lowest-common-ancestor-of-a-binary-search-tree',
  'Lowest Common Ancestor of a Binary Tree': 'lowest-common-ancestor-of-a-binary-tree',
  'Number of 1 Bits': 'number-of-1-bits',
  '01 Matrix': '01-matrix',
  '3Sum': '3sum',
  '3Sum Closest': '3sum-closest',
  '4Sum II': '4sum-ii',
  'Evaluate Reverse Polish Notation': 'evaluate-reverse-polish-notation',
  'Reverse Nodes in k-Group': 'reverse-nodes-in-k-group',
  'Merge k Sorted Lists': 'merge-k-sorted-lists',
  'Kth Largest Element in a Stream': 'kth-largest-element-in-a-stream',
  'Maximum Size Subarray Sum Equals k': 'maximum-size-subarray-sum-equals-k',
  'Range Sum Query Immutable': 'range-sum-query-immutable',
  'Range Sum Query 2D Immutable': 'range-sum-query-2d-immutable',
  'Search Suggestions System': 'search-suggestions-system',
  'Make Sum Divisible by P': 'make-sum-divisible-by-p',
  'Implement Trie': 'implement-trie-prefix-tree',
  'Meeting Rooms II (revisit without notes)': 'meeting-rooms-ii',
  'Longest Subarray of 1s After Deleting One Element': 'longest-subarray-of-1s-after-deleting-one-element',
  'Find if Path Exists in Graph': 'find-if-path-exists-in-graph',
};

const PREMIUM_SLUGS = new Set<string>([
  'meeting-rooms',
  'meeting-rooms-ii',
  'walls-and-gates',
  'graph-valid-tree',
  'number-of-connected-components-in-an-undirected-graph',
  'alien-dictionary',
  'maximum-size-subarray-sum-equals-k',
  'employee-free-time',
  'encode-and-decode-strings',
  'parallel-courses',
]);

function toLeetCodeSlug(title: string): string {
  if (SLUG_OVERRIDES[title]) return SLUG_OVERRIDES[title];
  return title
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function buildPlanDays(): PlanDay[] {
  const regularDays: PlanDay[] = RAW_PLAN.map((entry) => {
    const isReview = entry.rawProblems.startsWith('REVIEW:');
    const cleaned = isReview ? entry.rawProblems.slice('REVIEW:'.length).trim() : entry.rawProblems;
    const items = cleaned
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);

    const tasks: PlanTask[] = items.map((item, idx) => {
      const isRedo = item.toUpperCase() === 'REDO';
      if (isRedo) {
        return {
          id: `d${entry.day}-${idx}`,
          name: 'Redo Queue (Failed / Hint Problems)',
          type: 'redo',
          day: entry.day,
          pattern: entry.pattern,
        };
      }
      const slug = toLeetCodeSlug(item);
      return {
        id: `d${entry.day}-${idx}`,
        name: item,
        slug,
        ...(PREMIUM_SLUGS.has(slug) ? { isPremium: true } : {}),
        type: 'problem',
        day: entry.day,
        pattern: entry.pattern,
      };
    });

    return {
      day: entry.day,
      dateLabel: entry.dateLabel,
      pattern: entry.pattern,
      isReview,
      isBuffer: false,
      tasks,
    };
  });

  return [...regularDays, ...buildBufferDays()];
}

export const PLAN_DAYS: PlanDay[] = buildPlanDays();

export const PLAN_DAY_MAP: Record<number, PlanDay> = Object.fromEntries(
  PLAN_DAYS.map((d) => [d.day, d])
);

export const ALL_PLANNED_PROBLEMS: PlanTask[] = PLAN_DAYS.flatMap((d) =>
  d.tasks.filter((t) => t.type === 'problem')
);

export const TOTAL_PLANNED_PROBLEMS: number = ALL_PLANNED_PROBLEMS.length;

export const PER_PATTERN_COUNTS: Record<string, number> = PATTERNS.reduce(
  (acc, p) => {
    acc[p.name] = ALL_PLANNED_PROBLEMS.filter((t) => t.pattern === p.name).length;
    return acc;
  },
  {} as Record<string, number>
);
