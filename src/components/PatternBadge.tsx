import React from 'react';
import { getPatternMeta } from '../data/patterns';

interface PatternBadgeProps {
  pattern: string;
  short?: boolean;
  size?: 'sm' | 'md';
}

export const PatternBadge: React.FC<PatternBadgeProps> = ({
  pattern,
  short = false,
  size = 'sm',
}) => {
  const meta = getPatternMeta(pattern);
  const label = short ? meta.shortName : meta.name;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium border ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs sm:text-sm'
      }`}
      style={{
        backgroundColor: `${meta.hexColor}18`,
        borderColor: `${meta.hexColor}45`,
        color: meta.hexColor,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.hexColor }}
      />
      <span className="truncate">{label}</span>
    </span>
  );
};
