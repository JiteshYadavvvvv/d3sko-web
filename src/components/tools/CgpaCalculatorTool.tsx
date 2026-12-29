'use client';

import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Trash2 } from 'lucide-react';
import { TACTILE_SPRING, WEIGHTED_SPRING } from '../../lib/motion';

interface GradeRow {
  id: string;
  label: string;
  credits: number;
  grade: number;
}

const CGPA_STORAGE_KEY = 'd3sko:cgpa-rows:v1';

const DEFAULT_ROWS: GradeRow[] = [
  { id: 'sem-1', label: 'Semester 01', credits: 20, grade: 8.6 },
  { id: 'sem-2', label: 'Semester 02', credits: 22, grade: 8.9 },
  { id: 'sem-3', label: 'Semester 03', credits: 21, grade: 9.1 },
];

function readRows(): GradeRow[] {
  if (typeof window === 'undefined') return DEFAULT_ROWS;
  try {
    const raw = window.localStorage.getItem(CGPA_STORAGE_KEY);
    if (!raw) return DEFAULT_ROWS;
    return JSON.parse(raw) as GradeRow[];
  } catch {
    return DEFAULT_ROWS;
  }
}

export function CgpaCalculatorTool() {
  const [rows, setRows] = useState<GradeRow[]>(readRows);
  const [label, setLabel] = useState('');
  const [credits, setCredits] = useState('4');
  const [grade, setGrade] = useState('9.0');

  const [targetCgpa, setTargetCgpa] = useState('9.00');
  const [remainingCredits, setRemainingCredits] = useState('22');

  useEffect(() => {
    try {
      window.localStorage.setItem(CGPA_STORAGE_KEY, JSON.stringify(rows));
    } catch {
      return;
    }
  }, [rows]);

  const summary = useMemo(() => {
    let totalCredits = 0;
    let totalPoints = 0;
    for (const row of rows) {
      if (row.credits > 0) {
        totalCredits += row.credits;
        totalPoints += row.credits * row.grade;
      }
    }
    const cumulative = totalCredits > 0 ? totalPoints / totalCredits : 0;

    const desired = Number.parseFloat(targetCgpa);
    const remCredits = Number.parseFloat(remainingCredits);
    let requiredSgpa: number | null = null;
    if (
      Number.isFinite(desired) &&
      Number.isFinite(remCredits) &&
      remCredits > 0
    ) {
      requiredSgpa =
        (desired * (totalCredits + remCredits) - totalPoints) / remCredits;
    }

    return { totalCredits, cumulative, requiredSgpa };
  }, [rows, targetCgpa, remainingCredits]);

  const handleAddRow = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedCredits = Number.parseFloat(credits);
    const parsedGrade = Number.parseFloat(grade);
    if (!Number.isFinite(parsedCredits) || parsedCredits <= 0) return;
    if (!Number.isFinite(parsedGrade) || parsedGrade < 0) return;

    const nextRow: GradeRow = {
      id: `row-${Date.now().toString(36)}`,
      label: label.trim() || `Entry 0${rows.length + 1}`,
      credits: parsedCredits,
      grade: parsedGrade,
    };

    setRows((prev) => [...prev, nextRow]);
    setLabel('');
  };

  const handleUpdateRow = (
    id: string,
    field: 'label' | 'credits' | 'grade',
    value: string,
  ) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        if (field === 'label') return { ...row, label: value };
        const numeric = Number.parseFloat(value);
        return {
          ...row,
          [field]: Number.isFinite(numeric) && numeric >= 0 ? numeric : 0,
        };
      }),
    );
  };

  const handleDeleteRow = (id: string) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
  };

  return (
    <div className="space-y-10 pt-4">
      <div className="grid grid-cols-1 gap-8 border-b border-[#FFFFFF]/20 pb-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-5">
          <div className="font-sans text-xs font-semibold tracking-[0.08em] text-[#FFFFFF]/55 uppercase">
            Cumulative CGPA
          </div>
          <div className="mt-2 flex items-baseline gap-4">
            <span className="font-display text-[clamp(3rem,6vw,4.5rem)] font-bold leading-none tracking-[-0.04em] tabular-nums text-[#FFFFFF]">
              {summary.cumulative.toFixed(2)}
            </span>
            <span className="font-sans text-sm font-semibold tabular-nums text-[#FFFFFF]/55 uppercase">
              {summary.totalCredits} Credits
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:items-end lg:col-span-7">
          <div>
            <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#FFFFFF]/55">
              Target CGPA
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={targetCgpa}
              onChange={(e) => setTargetCgpa(e.target.value)}
              className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-display text-lg font-bold tabular-nums text-[#FFFFFF] focus:border-[#FF5D00] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#FFFFFF]/55">
              Remaining Credits
            </label>
            <input
              type="number"
              step="1"
              min="1"
              value={remainingCredits}
              onChange={(e) => setRemainingCredits(e.target.value)}
              className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-display text-lg font-bold tabular-nums text-[#FFFFFF] focus:border-[#FF5D00] focus:outline-none"
            />
          </div>

          <div className="border-l border-[#FFFFFF]/20 pl-4">
            <div className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#FFFFFF]/55">
              Required Avg SGPA
            </div>
            <div className="mt-1 font-display text-3xl font-bold tabular-nums text-[#FF5D00]">
              {summary.requiredSgpa === null
                ? '—'
                : summary.requiredSgpa.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleAddRow}
        className="grid grid-cols-1 gap-4 border-b border-[#FFFFFF]/20 pb-6 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-5">
          <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#FFFFFF]/55">
            Subject / Semester
          </label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Semester 04 or CS 341"
            className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-sans text-sm font-medium text-[#FFFFFF] placeholder:text-[#FFFFFF]/35 focus:border-[#FF5D00] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#FFFFFF]/55">
            Credits
          </label>
          <input
            type="number"
            step="0.5"
            min="0.5"
            required
            value={credits}
            onChange={(e) => setCredits(e.target.value)}
            className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-sans text-sm font-semibold tabular-nums text-[#FFFFFF] focus:border-[#FF5D00] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#FFFFFF]/55">
            Grade / SGPA
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            required
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-sans text-sm font-semibold tabular-nums text-[#FFFFFF] focus:border-[#FF5D00] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <motion.button
            type="submit"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={TACTILE_SPRING}
            className="flex h-10 w-full items-center justify-center gap-1.5 bg-[#FF5D00] font-display text-xs font-bold tracking-[0.08em] text-[#000000] uppercase"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </motion.button>
        </div>
      </form>

      <div className="divide-y divide-[#FFFFFF]/15 border-b border-[#FFFFFF]/15">
        <AnimatePresence mode="popLayout" initial={false}>
          {rows.map((row) => (
            <motion.div
              key={row.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={WEIGHTED_SPRING}
              className="grid grid-cols-12 items-center gap-3 py-3.5"
            >
              <div className="col-span-6 sm:col-span-6">
                <input
                  type="text"
                  value={row.label}
                  onChange={(e) => handleUpdateRow(row.id, 'label', e.target.value)}
                  className="w-full bg-transparent font-display text-base font-bold uppercase text-[#FFFFFF] focus:text-[#FF5D00] focus:outline-none"
                />
              </div>

              <div className="col-span-2 sm:col-span-2">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={row.credits}
                  onChange={(e) => handleUpdateRow(row.id, 'credits', e.target.value)}
                  aria-label="Credits"
                  className="w-full bg-transparent text-right font-sans text-sm font-semibold tabular-nums text-[#FFFFFF]/80 focus:text-[#FFFFFF] focus:outline-none"
                />
              </div>

              <div className="col-span-3 sm:col-span-3">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={row.grade}
                  onChange={(e) => handleUpdateRow(row.id, 'grade', e.target.value)}
                  aria-label="Grade"
                  className="w-full bg-transparent text-right font-display text-base font-bold tabular-nums text-[#FF5D00] focus:outline-none"
                />
              </div>

              <div className="col-span-1 flex justify-end">
                <motion.button
                  type="button"
                  onClick={() => handleDeleteRow(row.id)}
                  whileTap={{ scale: 0.9 }}
                  transition={TACTILE_SPRING}
                  aria-label={`Remove ${row.label}`}
                  className="text-[#FFFFFF]/40 transition-colors hover:text-[#FFFFFF]"
                >
                  <Trash2 className="h-4 w-4" />
                </motion.button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
