import type {
  ModuleDefinition,
  NoteDocument,
  ReminderItem,
  StudentToolItem,
  TodoItem,
  YtCourseItem,
} from '../types/workspace';

function localDateIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function offsetDayIso(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return localDateIso(date);
}

function offsetDateTimeIso(daysOffset: number, hours: number, minutes: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

export const NAV_MODULES: ModuleDefinition[] = [
  { id: 'todos', path: '/todos', label: 'Tasks' },
  { id: 'reminders', path: '/reminders', label: 'Reminders' },
  { id: 'yt-timeline', path: '/yt-timeline', label: 'YT Timeline' },
  { id: 'notes', path: '/notes', label: 'Notes' },
  { id: 'tools', path: '/tools', label: 'Tools' },
  { id: 'about', path: '/about', label: 'About' },
];

export const ALL_MODULES: ModuleDefinition[] = [
  { id: 'overview', path: '/', label: 'Desk' },
  ...NAV_MODULES,
];

export const STUDY_STREAK_DAYS_AGO: number[] = [
  2, 3, 5, 7, 8, 11, 14, 15, 19, 22, 26, 31, 34, 39, 44, 48, 53, 61, 68, 74, 82, 91, 103, 112,
];

export function getSeededStreakDates(): string[] {
  return STUDY_STREAK_DAYS_AGO.map((daysAgo) => offsetDayIso(-daysAgo));
}

export const MOCK_TODOS: TodoItem[] = [
  {
    id: 'td-01',
    title: 'DSA',
    tag: 'GRAPH TREES',
    dueDate: offsetDayIso(0),
    priority: 'high',
    completed: false,
    createdAt: offsetDateTimeIso(-1, 9, 0),
  },
  {
    id: 'td-02',
    title: 'MATH',
    tag: 'SVD PSET 07',
    dueDate: offsetDayIso(0),
    priority: 'high',
    completed: false,
    createdAt: offsetDateTimeIso(-1, 10, 30),
  },
  {
    id: 'td-03',
    title: 'OS LAB',
    tag: 'SLAB ALLOCATOR',
    dueDate: offsetDayIso(1),
    priority: 'high',
    completed: false,
    createdAt: offsetDateTimeIso(-1, 11, 15),
  },
  {
    id: 'td-04',
    title: 'FINISH VIDEO',
    tag: 'MIT 18.06 L20',
    dueDate: offsetDayIso(0),
    priority: 'medium',
    completed: true,
    createdAt: offsetDateTimeIso(-2, 14, 15),
  },
  {
    id: 'td-05',
    title: 'READ PDF',
    tag: 'BOYD CH.04',
    dueDate: offsetDayIso(2),
    priority: 'medium',
    completed: false,
    createdAt: offsetDateTimeIso(-2, 17, 45),
  },
  {
    id: 'td-06',
    title: 'REVISION',
    tag: 'RAFT PROOF',
    dueDate: offsetDayIso(-1),
    priority: 'low',
    completed: true,
    createdAt: offsetDateTimeIso(-3, 15, 0),
  },
];

export const MOCK_REMINDERS: ReminderItem[] = [
  {
    id: 'rm-01',
    title: 'Distributed Systems Oral Check-in',
    remindAt: offsetDateTimeIso(0, 21, 30),
    repeat: 'none',
    dismissed: false,
    createdAt: offsetDateTimeIso(-1, 10, 0),
  },
  {
    id: 'rm-02',
    title: 'Spaced Repetition — Core Deck',
    remindAt: offsetDateTimeIso(0, 23, 0),
    repeat: 'daily',
    dismissed: false,
    createdAt: offsetDateTimeIso(-3, 8, 0),
  },
  {
    id: 'rm-03',
    title: 'Linear Algebra PSet 07 Submission',
    remindAt: offsetDateTimeIso(1, 18, 0),
    repeat: 'none',
    dismissed: false,
    createdAt: offsetDateTimeIso(-1, 13, 20),
  },
  {
    id: 'rm-04',
    title: 'Database Internals Weekly Lab Sync',
    remindAt: offsetDateTimeIso(4, 10, 0),
    repeat: 'weekly',
    dismissed: false,
    createdAt: offsetDateTimeIso(-5, 9, 15),
  },
  {
    id: 'rm-05',
    title: 'OS Kernel Checkpoint 02',
    remindAt: offsetDateTimeIso(-1, 16, 0),
    repeat: 'none',
    dismissed: true,
    createdAt: offsetDateTimeIso(-4, 12, 0),
  },
];

export const MOCK_YT_COURSES: YtCourseItem[] = [
  {
    id: 'yt-01',
    courseCode: 'MIT 18.06',
    title: 'Eigenvalues, SVD & Spectral Geometry',
    instructor: 'G. Strang',
    completedLectures: 19,
    totalLectures: 34,
    currentTimestamp: '38:14 / 49:02',
    nextTopic: 'Lec 20 — Positive Definite Matrices',
  },
  {
    id: 'yt-02',
    courseCode: 'CMU 15-445',
    title: 'B+Trees, Buffer Pools & Concurrency',
    instructor: 'A. Pavlo',
    completedLectures: 12,
    totalLectures: 25,
    currentTimestamp: '54:08 / 01:18:40',
    nextTopic: 'Lec 13 — Two-Phase Locking Protocols',
  },
  {
    id: 'yt-03',
    courseCode: 'CS 229',
    title: 'Convexity & Kernel Generalization Bounds',
    instructor: 'A. Ng',
    completedLectures: 8,
    totalLectures: 20,
    currentTimestamp: '21:45 / 01:12:10',
    nextTopic: 'Lec 09 — Bias-Variance Tradeoffs',
  },
];

export const MOCK_NOTES: NoteDocument[] = [
  {
    id: 'nt-01',
    title: 'raft-consensus-invariants.md',
    format: 'MD',
    course: 'CS 341',
    pagesOrLines: '412 lines',
    updatedAt: '14m ago',
  },
  {
    id: 'nt-02',
    title: 'Boyd_Convex_Optimization_Ch04.pdf',
    format: 'PDF',
    course: 'MATH 301',
    pagesOrLines: '48 pages',
    updatedAt: '2h ago',
  },
  {
    id: 'nt-03',
    title: 'virtual-memory-page-tables.pdf',
    format: 'PDF',
    course: 'SYS 410',
    pagesOrLines: '19 pages',
    updatedAt: 'Yesterday',
  },
  {
    id: 'nt-04',
    title: 'spectral-theorem-cheatsheet.tex',
    format: 'TEX',
    course: 'MATH 18.06',
    pagesOrLines: '128 lines',
    updatedAt: '3d ago',
  },
];

export const MOCK_TOOLS: StudentToolItem[] = [
  {
    id: 'tl-01',
    name: 'Focus Cadence',
    metric: '50 / 10',
    status: 'Session Ready',
  },
  {
    id: 'tl-02',
    name: 'Term GPA Projection',
    metric: '3.92',
    status: '18.0 Credits',
  },
  {
    id: 'tl-03',
    name: 'LaTeX Scratchpad',
    metric: '24 Macros',
    status: 'Synced Local',
  },
];
