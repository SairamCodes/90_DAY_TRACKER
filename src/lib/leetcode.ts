import { PlanTask } from '../types';

export function getLeetCodeUrl(task: Pick<PlanTask, 'name' | 'slug'>): string {
  if (task.slug) {
    return `https://leetcode.com/problems/${task.slug}/`;
  }
  return `https://leetcode.com/problemset/?search=${encodeURIComponent(task.name)}`;
}
