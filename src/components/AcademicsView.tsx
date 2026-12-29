'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowUpRight, Check, FileText, Play, Plus } from 'lucide-react';
import { AIT_BRANCHES, AIT_YEARS } from '../data/mockWorkspace';
import { api } from '../lib/api';
import { EDITORIAL_EASE, gsap } from '../lib/gsap';
import { TACTILE_SPRING, WEIGHTED_SPRING } from '../lib/motion';
import type {
  AitBranch,
  AitYear,
  ModuleId,
  SyllabusCourse,
  SyllabusUnit,
} from '../types/workspace';

interface AcademicsViewProps {
  onPushUnitToTasks: (courseCode: string, unit: SyllabusUnit) => Promise<void>;
  onSelectModule: (id: ModuleId) => void;
}

export function AcademicsView({
  onPushUnitToTasks,
  onSelectModule,
}: AcademicsViewProps) {
  const containerRef = useRef<HTMLElement>(null);

  const [year, setYear] = useState<AitYear>('FE');
  const [branch, setBranch] = useState<AitBranch>('CE');
  const [courses, setCourses] = useState<SyllabusCourse[]>(() =>
    api.academics.getSyllabusSync('FE', 'CE'),
  );
  const [jsonOpen, setJsonOpen] = useState(false);
  const [jsonDraft, setJsonDraft] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [pushedIds, setPushedIds] = useState<Record<string, boolean>>({});

  const studentLinks = useMemo(() => api.academics.studentLinks(), []);

  useEffect(() => {
    setCourses(api.academics.getSyllabusSync(year, branch));
    setJsonOpen(false);
    setJsonError(null);
  }, [year, branch]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.acad-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.06,
        ease: EDITORIAL_EASE,
      });
    }, containerRef);

    return () => ctx.revert();
  }, [year, branch]);

  const stats = useMemo(() => {
    let totalUnits = 0;
    let completedUnits = 0;
    let totalHours = 0;
    let completedHours = 0;

    for (const course of courses) {
      for (const unit of course.units) {
        totalUnits += 1;
        totalHours += unit.hours;
        if (unit.completed) {
          completedUnits += 1;
          completedHours += unit.hours;
        }
      }
    }

    const percent =
      totalUnits === 0 ? 0 : Math.round((completedUnits / totalUnits) * 100);

    return { totalUnits, completedUnits, totalHours, completedHours, percent };
  }, [courses]);

  const handleToggleUnit = async (courseCode: string, unitId: string) => {
    setCourses((prev) =>
      prev.map((course) =>
        course.code !== courseCode
          ? course
          : {
              ...course,
              units: course.units.map((unit) =>
                unit.id === unitId
                  ? { ...unit, completed: !unit.completed }
                  : unit,
              ),
            },
      ),
    );
    const updated = await api.academics.toggleUnit(
      year,
      branch,
      courseCode,
      unitId,
    );
    setCourses(updated);
  };

  const handleOpenJsonEditor = () => {
    if (!jsonOpen) {
      setJsonDraft(JSON.stringify(courses, null, 2));
      setJsonError(null);
    }
    setJsonOpen((prev) => !prev);
  };

  const handleSaveJson = async () => {
    try {
      const parsed = JSON.parse(jsonDraft) as SyllabusCourse[];
      if (!Array.isArray(parsed)) {
        setJsonError('JSON root must be an array of courses.');
        return;
      }
      const saved = await api.academics.saveSyllabus(year, branch, parsed);
      setCourses(saved);
      setJsonError(null);
      setJsonOpen(false);
    } catch {
      setJsonError('Invalid JSON syntax. Verify brackets and quotes.');
    }
  };

  const handleResetSyllabus = async () => {
    const reset = await api.academics.resetSyllabus(year, branch);
    setCourses(reset);
    setJsonDraft(JSON.stringify(reset, null, 2));
    setJsonError(null);
  };

  const handlePushUnit = async (courseCode: string, unit: SyllabusUnit) => {
    await onPushUnitToTasks(courseCode, unit);
    setPushedIds((prev) => ({ ...prev, [unit.id]: true }));
    window.setTimeout(() => {
      setPushedIds((prev) => ({ ...prev, [unit.id]: false }));
    }, 1800);
  };

  return (
    <section
      ref={containerRef}
      className="mx-auto w-full max-w-[1440px] px-5 pt-6 pb-16 sm:px-8 lg:px-12 xl:px-16 2xl:max-w-[1600px] 2xl:px-24"
    >
      <div className="acad-reveal mb-8 grid grid-cols-1 gap-6 border-b border-[#FFFFFF]/20 pb-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <div className="mb-2 font-sans text-xs font-bold tracking-[0.14em] text-[#FF5D00] uppercase">
            AIT Pune // Autonomous NEP Syllabus
          </div>
          <h1 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] font-bold uppercase leading-[0.88] tracking-[-0.045em] text-[#FFFFFF]">
            ACADEMICS
          </h1>
        </div>

        <div className="lg:col-span-5">
          <div className="mb-2 flex items-baseline justify-between font-sans text-xs font-semibold uppercase text-[#FFFFFF]/75">
            <span>
              {year} · {branch} Progress
            </span>
            <span className="tabular-nums text-[#FFFFFF]">
              {stats.completedUnits}/{stats.totalUnits} Units · {stats.completedHours}/
              {stats.totalHours}H ({stats.percent}%)
            </span>
          </div>
          <div className="h-[3px] w-full overflow-hidden bg-[#FFFFFF]/15">
            <motion.div
              initial={false}
              animate={{ scaleX: stats.percent / 100 }}
              transition={WEIGHTED_SPRING}
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full bg-[#FF5D00]"
            />
          </div>
        </div>
      </div>

      <div className="acad-reveal mb-8 border-b border-[#FFFFFF]/20 pb-5">
        <div className="mb-3 font-sans text-[11px] font-bold tracking-[0.12em] text-[#FFFFFF]/50 uppercase">
          Student Section Quick Links
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {studentLinks.map((link) => (
            <motion.button
              key={link.id}
              type="button"
              onClick={() => {
                if (link.targetModule) onSelectModule(link.targetModule);
              }}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              transition={TACTILE_SPRING}
              className="group flex items-center justify-between border border-[#FFFFFF]/20 px-4 py-3 text-left transition-colors hover:border-[#FF5D00]"
            >
              <div className="min-w-0">
                <div className="truncate font-display text-sm font-bold uppercase text-[#FFFFFF] group-hover:text-[#FF5D00]">
                  {link.label}
                </div>
                <div className="truncate font-sans text-[11px] text-[#FFFFFF]/45">
                  {link.endpoint}
                </div>
              </div>
              <ArrowUpRight className="ml-3 h-4 w-4 shrink-0 text-[#FFFFFF]/55 group-hover:text-[#FF5D00]" />
            </motion.button>
          ))}
        </div>
      </div>

      <div className="acad-reveal mb-8 flex flex-col justify-between gap-6 border-b border-[#FFFFFF]/20 pb-5 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-8">
          <LayoutGroup id="ait-year-tabs">
            <div className="flex items-center gap-5">
              <span className="font-sans text-xs font-semibold text-[#FFFFFF]/45 uppercase">
                Year
              </span>
              {AIT_YEARS.map((item) => {
                const selected = year === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setYear(item)}
                    className={`relative pb-1.5 font-display text-base font-bold uppercase transition-colors focus:outline-none ${
                      selected
                        ? 'text-[#FF5D00]'
                        : 'text-[#FFFFFF]/55 hover:text-[#FFFFFF]'
                    }`}
                  >
                    <span>{item}</span>
                    {selected && (
                      <motion.span
                        layoutId="ait-year-underline"
                        transition={WEIGHTED_SPRING}
                        className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#FF5D00]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          <LayoutGroup id="ait-branch-tabs">
            <div className="flex items-center gap-5">
              <span className="font-sans text-xs font-semibold text-[#FFFFFF]/45 uppercase">
                Branch
              </span>
              {AIT_BRANCHES.map((item) => {
                const selected = branch === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setBranch(item)}
                    className={`relative pb-1.5 font-display text-base font-bold uppercase transition-colors focus:outline-none ${
                      selected
                        ? 'text-[#FFFFFF]'
                        : 'text-[#FFFFFF]/55 hover:text-[#FFFFFF]'
                    }`}
                  >
                    <span>{item}</span>
                    {selected && (
                      <motion.span
                        layoutId="ait-branch-underline"
                        transition={WEIGHTED_SPRING}
                        className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#FFFFFF]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        <motion.button
          type="button"
          onClick={handleOpenJsonEditor}
          whileTap={{ scale: 0.96 }}
          transition={TACTILE_SPRING}
          className="self-start border border-[#FFFFFF]/30 px-4 py-2 font-display text-xs font-bold tracking-[0.08em] text-[#FFFFFF] uppercase transition-colors hover:border-[#FF5D00] hover:text-[#FF5D00] lg:self-auto"
        >
          {jsonOpen ? 'Close JSON' : 'Import / Edit JSON'}
        </motion.button>
      </div>

      <AnimatePresence initial={false}>
        {jsonOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={WEIGHTED_SPRING}
            className="mb-10 overflow-hidden border-b border-[#FFFFFF]/20 pb-6"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="font-sans text-xs font-semibold text-[#FFFFFF]/70 uppercase">
                Paste Autonomous / NEP Course JSON ({year} · {branch})
              </span>
              {jsonError && (
                <span className="font-sans text-xs font-semibold text-[#FF5D00]">
                  {jsonError}
                </span>
              )}
            </div>

            <textarea
              value={jsonDraft}
              onChange={(e) => setJsonDraft(e.target.value)}
              spellCheck={false}
              className="h-64 w-full border border-[#FFFFFF]/25 bg-[#0a0a0a] p-4 font-mono text-xs leading-relaxed text-[#FFFFFF] focus:border-[#FF5D00] focus:outline-none"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => void handleResetSyllabus()}
                className="font-sans text-xs font-semibold text-[#FFFFFF]/55 uppercase hover:text-[#FFFFFF]"
              >
                Reset Seeded Syllabus
              </button>

              <motion.button
                type="button"
                onClick={() => void handleSaveJson()}
                whileTap={{ scale: 0.96 }}
                transition={TACTILE_SPRING}
                className="bg-[#FF5D00] px-5 py-2 font-display text-xs font-bold tracking-[0.08em] text-[#000000] uppercase"
              >
                Apply &amp; Save JSON
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-12">
        {courses.map((course) => {
          const courseDone = course.units.filter((u) => u.completed).length;
          return (
            <div key={course.code} className="acad-reveal">
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-3 border-b border-[#FFFFFF]/25 pb-3">
                <div className="flex flex-wrap items-baseline gap-4">
                  <span className="font-display text-xs font-bold tracking-[0.12em] text-[#FF5D00] uppercase">
                    {course.code}
                  </span>
                  <h2 className="font-display text-xl font-bold uppercase tracking-[-0.02em] text-[#FFFFFF] sm:text-2xl">
                    {course.title}
                  </h2>
                </div>

                <div className="flex items-center gap-4 font-sans text-xs font-semibold tabular-nums text-[#FFFFFF]/60 uppercase">
                  <span>{course.credits} Credits</span>
                  <span>
                    {courseDone}/{course.units.length} Done
                  </span>
                </div>
              </div>

              <div className="divide-y divide-[#FFFFFF]/14">
                {course.units.map((unit) => {
                  const isPushed = Boolean(pushedIds[unit.id]);
                  return (
                    <div
                      key={unit.id}
                      className="flex flex-col justify-between gap-4 py-4 lg:flex-row lg:items-center"
                    >
                      <div className="flex min-w-0 items-start gap-4 sm:items-center">
                        <motion.button
                          type="button"
                          onClick={() =>
                            void handleToggleUnit(course.code, unit.id)
                          }
                          whileTap={{ scale: 0.9 }}
                          transition={TACTILE_SPRING}
                          aria-label={`Toggle ${unit.title}`}
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border transition-colors sm:mt-0 ${
                            unit.completed
                              ? 'border-[#FF5D00] bg-[#FF5D00] text-[#000000]'
                              : 'border-[#FFFFFF]/45 bg-transparent hover:border-[#FFFFFF]'
                          }`}
                        >
                          {unit.completed && (
                            <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                          )}
                        </motion.button>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-3">
                            <span className="font-display text-xs font-bold tracking-[0.08em] text-[#FFFFFF]/55 uppercase">
                              {unit.unitNumber}
                            </span>
                            <span
                              className={`font-display text-base font-bold uppercase tracking-[-0.01em] sm:text-lg ${
                                unit.completed
                                  ? 'text-[#FFFFFF]/40 line-through'
                                  : 'text-[#FFFFFF]'
                              }`}
                            >
                              {unit.title}
                            </span>
                            <span className="font-sans text-xs font-semibold tabular-nums text-[#FF5D00]">
                              {String(unit.hours).padStart(2, '0')}H
                            </span>
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 font-sans text-xs text-[#FFFFFF]/55">
                            <button
                              type="button"
                              onClick={() => onSelectModule('yt-timeline')}
                              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#FFFFFF]"
                            >
                              <Play className="h-3 w-3 text-[#FF5D00]" />
                              <span>{unit.ytSlot}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectModule('notes')}
                              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#FFFFFF]"
                            >
                              <FileText className="h-3 w-3 text-[#FFFFFF]/70" />
                              <span>{unit.pdfSlot}</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center pl-9 lg:pl-0">
                        <motion.button
                          type="button"
                          onClick={() => void handlePushUnit(course.code, unit)}
                          whileHover={{ x: 2 }}
                          whileTap={{ scale: 0.95 }}
                          transition={TACTILE_SPRING}
                          className={`inline-flex items-center gap-1.5 border px-3.5 py-1.5 font-display text-[11px] font-bold tracking-[0.08em] uppercase transition-colors ${
                            isPushed
                              ? 'border-[#FF5D00] bg-[#FF5D00] text-[#000000]'
                              : 'border-[#FFFFFF]/25 text-[#FFFFFF]/80 hover:border-[#FF5D00] hover:text-[#FF5D00]'
                          }`}
                        >
                          {isPushed ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Pushed</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              <span>Push Unit to Tasks</span>
                            </>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
