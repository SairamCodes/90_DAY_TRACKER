import React from 'react';

export const PremiumBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    title="Needs LeetCode Premium"
    className={`inline-flex items-center px-1.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-[10px] font-semibold shrink-0 ${className}`}
  >
    Premium
  </span>
);
