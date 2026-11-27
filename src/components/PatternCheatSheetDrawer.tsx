import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Sparkles, Trophy, X } from 'lucide-react';
import { getPatternMeta } from '../data/patterns';

interface PatternCheatSheetDrawerProps {
  open: boolean;
  onClose: () => void;
  pattern: string;
}

export const PatternCheatSheetDrawer: React.FC<PatternCheatSheetDrawerProps> = ({
  open,
  onClose,
  pattern,
}) => {
  const meta = getPatternMeta(pattern);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white dark:bg-[#0f172a] border-l border-slate-200 dark:border-slate-800 p-6 overflow-y-auto shadow-2xl"
            aria-label={`${meta.name} Cheat Sheet`}
          >
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div
                  className="h-9 w-9 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${meta.hexColor}22`, color: meta.hexColor }}
                >
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                    Pattern Cheat Sheet
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {meta.name}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Close cheat sheet"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Why This Pattern Matters
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  {meta.whyItMatters}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  Common Trigger Words & Shapes
                </h3>
                <div className="flex flex-wrap gap-2">
                  {meta.triggers.map((trigger) => (
                    <span
                      key={trigger}
                      className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium border"
                      style={{
                        backgroundColor: `${meta.hexColor}15`,
                        borderColor: `${meta.hexColor}40`,
                        color: meta.hexColor,
                      }}
                    >
                      "{trigger}"
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                  <Trophy className="h-3.5 w-3.5 text-emerald-400" />
                  Boss Problem (Blank-Screen Target)
                </h3>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4">
                  <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                    {meta.hardestProblem}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Save this for Buffer & Revision days—re-solve from a blank screen without notes.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Deliberate Practice Reminder
                </p>
                <p>1. Say the brute force aloud first.</p>
                <p>2. Ask: what work is repeated, and what do I wish I already knew?</p>
                <p>3. 25 min stuck → Hint only. 40 min → Read, close, rewrite.</p>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
