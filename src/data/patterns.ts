import { PatternMeta } from '../types';

export const PATTERNS: PatternMeta[] = [
  {
    name: 'Arrays and Hashing',
    shortName: 'Arrays & Hash',
    hexColor: '#10b981',
    whyItMatters: 'Turns O(n^2) pair and frequency lookups into O(n) single-pass solutions.',
    triggers: ['pair/complement', 'frequency count', 'duplicate check', 'anagram / grouping', 'O(n) lookup'],
    hardestProblem: 'First Missing Positive',
  },
  {
    name: 'Prefix Sum',
    shortName: 'Prefix Sum',
    hexColor: '#06b6d4',
    whyItMatters: 'Answers arbitrary range-sum and subarray-sum queries in O(1) after O(n) precomputation.',
    triggers: ['subarray sum equals', 'range sum queries', 'divisible by k', 'contiguous subarray', '2D matrix sum'],
    hardestProblem: 'Maximum Sum of 3 Non-Overlapping Subarrays',
  },
  {
    name: 'Two Pointers',
    shortName: 'Two Pointers',
    hexColor: '#3b82f6',
    whyItMatters: 'Eliminates inner loops on sorted arrays, palindromes, and in-place partitioning.',
    triggers: ['sorted array', 'in-place', 'triplet / pair sum', 'palindrome', 'opposite ends'],
    hardestProblem: 'Trapping Rain Water',
  },
  {
    name: 'Sliding Window',
    shortName: 'Sliding Window',
    hexColor: '#6366f1',
    whyItMatters: 'Maintains a valid contiguous window in O(n) without recomputing from scratch.',
    triggers: ['contiguous subarray/substring', 'longest/shortest with constraint', 'at most K', 'fixed size K', 'window'],
    hardestProblem: 'Minimum Window Substring',
  },
  {
    name: 'Stack and Monotonic Stack',
    shortName: 'Stack',
    hexColor: '#8b5cf6',
    whyItMatters: 'Tracks nested structure and finds the next greater or smaller element in O(n).',
    triggers: ['next greater / previous smaller', 'valid parentheses', 'nested / evaluate expression', 'histogram / span', 'undo / LIFO'],
    hardestProblem: 'Largest Rectangle in Histogram',
  },
  {
    name: 'Binary Search',
    shortName: 'Binary Search',
    hexColor: '#a855f7',
    whyItMatters: 'Halves the search space on sorted data or monotonic feasibility functions.',
    triggers: ['sorted / rotated', 'minimize the maximum', 'maximize the minimum', 'feasible(x)', 'O(log n)'],
    hardestProblem: 'Median of Two Sorted Arrays',
  },
  {
    name: 'Linked List',
    shortName: 'Linked List',
    hexColor: '#ec4899',
    whyItMatters: 'Tests pointer discipline, cycle detection, and in-place structural rewiring.',
    triggers: ['in-place reversal', 'fast & slow pointer', 'cycle / middle', 'k-th from end', 'merge lists'],
    hardestProblem: 'Reverse Nodes in k-Group',
  },
  {
    name: 'Trees and BST',
    shortName: 'Trees & BST',
    hexColor: '#f43f5e',
    whyItMatters: 'Breaks hierarchical problems into recursive subtree contracts or level-order BFS.',
    triggers: ['subtree / depth / height', 'level order', 'BST property (inorder sorted)', 'lowest common ancestor', 'serialize / path'],
    hardestProblem: 'Binary Tree Maximum Path Sum',
  },
  {
    name: 'Heap and Priority Queue',
    shortName: 'Heap / PQ',
    hexColor: '#f97316',
    whyItMatters: 'Extracts running min/max or top-K elements in O(log n) without full sorting.',
    triggers: ['top K / Kth largest', 'streaming median', 'merge K sorted', 'schedule / greedy next best', 'closest K'],
    hardestProblem: 'Find Median from Data Stream',
  },
  {
    name: 'Backtracking',
    shortName: 'Backtracking',
    hexColor: '#eab308',
    whyItMatters: 'Systematically explores decision trees with pruning when all valid combinations are needed.',
    triggers: ['all subsets / permutations', 'combinations', 'board / grid search', 'partition into valid', 'choose-explore-unchoose'],
    hardestProblem: 'Sudoku Solver',
  },
  {
    name: 'Graphs BFS DFS Union Find',
    shortName: 'Graphs',
    hexColor: '#84cc16',
    whyItMatters: 'Models grids, networks, connected components, and unweighted shortest paths.',
    triggers: ['grid / islands', 'connected components', 'shortest steps (unweighted)', 'cycle / redundant edge', 'flood fill'],
    hardestProblem: 'Word Ladder II',
  },
  {
    name: 'Topological Sort and Shortest Paths',
    shortName: 'Topo & Shortest',
    hexColor: '#14b8a6',
    whyItMatters: 'Orders prerequisite DAGs and finds weighted minimum-cost paths with Dijkstra/Bellman-Ford.',
    triggers: ['prerequisites / dependency order', 'DAG', 'weighted shortest path', 'within K stops', 'minimum effort / MST'],
    hardestProblem: 'Reconstruct Itinerary',
  },
  {
    name: 'DP 1D',
    shortName: 'DP 1D',
    hexColor: '#0ea5e9',
    whyItMatters: 'Caches overlapping subproblems along a linear sequence of choices.',
    triggers: ['number of ways', 'minimum/maximum cost', 'choices at each step', 'cannot take adjacent', 'reach target'],
    hardestProblem: 'Burst Balloons',
  },
  {
    name: 'DP 2D and Strings',
    shortName: 'DP 2D & Strings',
    hexColor: '#2563eb',
    whyItMatters: 'Solves grid paths, two-string alignment, knapsack capacities, and interval DP.',
    triggers: ['two strings (match/edit/LCS)', 'grid paths', 'knapsack / subset sum', 'interval [i..j]', 'stock cooldown/k-tx'],
    hardestProblem: 'Regular Expression Matching',
  },
  {
    name: 'Greedy',
    shortName: 'Greedy',
    hexColor: '#d946ef',
    whyItMatters: 'Commits to locally optimal choices when exchange arguments guarantee global optimality.',
    triggers: ['sort by end/ratio first', 'locally optimal', 'jump / reach furthest', 'gas / fuel / candy', 'non-overlapping'],
    hardestProblem: 'Minimum Number of Refueling Stops',
  },
  {
    name: 'Intervals',
    shortName: 'Intervals',
    hexColor: '#fb7185',
    whyItMatters: 'Normalizes overlapping time ranges by sorting on start or end boundaries.',
    triggers: ['start & end times', 'merge overlapping', 'meeting rooms', 'free time', 'insert interval'],
    hardestProblem: 'Employee Free Time',
  },
  {
    name: 'Tries',
    shortName: 'Tries',
    hexColor: '#38bdf8',
    whyItMatters: 'Indexes strings character-by-character for fast prefix matching and bitwise XOR.',
    triggers: ['prefix search', 'autocomplete', 'word dictionary', 'wildcards in words', 'max XOR pair'],
    hardestProblem: 'Word Search II',
  },
  {
    name: 'Bit Manipulation and Math',
    shortName: 'Bits & Math',
    hexColor: '#f59e0b',
    whyItMatters: 'Uses XOR invariants, bitmasks, and matrix/number properties for O(1) space.',
    triggers: ['appears once / twice', 'power of two', 'bitmask / count 1s', 'no + or - operator', 'in-place matrix'],
    hardestProblem: 'Single Number III',
  },
];

export const BUFFER_PATTERN_META: PatternMeta = {
  name: 'Buffer and Revision',
  shortName: 'Buffer & Revision',
  hexColor: '#94a3b8',
  whyItMatters: 'Consolidate weak patterns, clear your Redo Queue, and re-solve the hardest problems cold.',
  triggers: ['blank screen', 'no notes', 'weakest patterns', 'catch-up', 'spaced repetition'],
  hardestProblem: 'Hardest problem per pattern',
};

export const PATTERN_MAP: Record<string, PatternMeta> = Object.fromEntries(
  [...PATTERNS, BUFFER_PATTERN_META].map((p) => [p.name, p])
);

export function getPatternMeta(name: string): PatternMeta {
  return PATTERN_MAP[name] ?? BUFFER_PATTERN_META;
}
