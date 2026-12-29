import type {
  ModuleDefinition,
  NoteDocument,
  ReminderItem,
  StudentToolItem,
  TodoItem,
  YtCourseItem,
} from '../types/workspace';

function offsetDayIso(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().slice(0, 10);
}

function offsetDateTimeIso(daysOffset: number, hours: number, minutes: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

export const MODULES: ModuleDefinition[] = [
  {
    id: 'overview',
    path: '/',
    index: '01',
    label: 'Overview',
    shortLabel: 'Overview',
    tagline: 'Editorial command surface for coursework, lectures, and deep focus.',
  },
  {
    id: 'todos',
    path: '/todos',
    index: '02',
    label: 'To-Do',
    shortLabel: 'To-Do',
    tagline: 'Weighted task queue sorted by academic urgency and cognitive load.',
  },
  {
    id: 'reminders',
    path: '/reminders',
    index: '03',
    label: 'Reminders',
    shortLabel: 'Reminders',
    tagline: 'Time-boxed deadlines, lab cutoffs, and spaced-repetition checkpoints.',
  },
  {
    id: 'yt-timeline',
    path: '/yt-timeline',
    index: '04',
    label: 'YT Timeline',
    shortLabel: 'YT Timeline',
    tagline: 'Timestamped lecture arcs, syllabus tracking, and playback resumes.',
  },
  {
    id: 'notes',
    path: '/notes',
    index: '05',
    label: 'Notes & PDFs',
    shortLabel: 'Notes',
    tagline: 'Markdown synthesis paired with annotated textbooks and problem sheets.',
  },
  {
    id: 'tools',
    path: '/tools',
    index: '06',
    label: 'Student Tools',
    shortLabel: 'Tools',
    tagline: 'Focus timer, GPA telemetry, LaTeX snippets, and citation utilities.',
  },
];

export const MOCK_TODOS: TodoItem[] = [
  {
    id: 'td-01',
    title: 'Prove Raft leader completeness invariant',
    tag: 'CS 341',
    dueDate: offsetDayIso(0),
    priority: 'high',
    completed: false,
    createdAt: offsetDateTimeIso(-1, 9, 0),
  },
  {
    id: 'td-02',
    title: 'Problem Set 07 — Singular Value Decomposition',
    tag: 'MATH 18.06',
    dueDate: offsetDayIso(1),
    priority: 'high',
    completed: false,
    createdAt: offsetDateTimeIso(-1, 11, 30),
  },
  {
    id: 'td-03',
    title: 'Annotate Transformer KV-cache memory bounds',
    tag: 'CS 229',
    dueDate: offsetDayIso(3),
    priority: 'medium',
    completed: true,
    createdAt: offsetDateTimeIso(-2, 14, 15),
  },
  {
    id: 'td-04',
    title: 'Refactor slab allocator free-list coalescing',
    tag: 'SYS 410',
    dueDate: offsetDayIso(5),
    priority: 'low',
    completed: false,
    createdAt: offsetDateTimeIso(-2, 17, 45),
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
    title: 'Spaced Repetition — Anki Core Deck',
    remindAt: offsetDateTimeIso(0, 23, 0),
    repeat: 'daily',
    dismissed: false,
    createdAt: offsetDateTimeIso(-3, 8, 0),
  },
  {
    id: 'rm-03',
    title: 'Linear Algebra PSet 07 Portal Lock',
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
    title: 'Operating Systems Kernel Checkpoint 02',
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
    pagesOrLines: '412 LINES',
    updatedAt: '14M AGO',
  },
  {
    id: 'nt-02',
    title: 'Boyd_Convex_Optimization_Ch04.pdf',
    format: 'PDF',
    course: 'MATH 301',
    pagesOrLines: '48 PAGES',
    updatedAt: '2H AGO',
  },
  {
    id: 'nt-03',
    title: 'virtual-memory-page-tables.pdf',
    format: 'PDF',
    course: 'SYS 410',
    pagesOrLines: '19 PAGES',
    updatedAt: 'YESTERDAY',
  },
  {
    id: 'nt-04',
    title: 'spectral-theorem-cheatsheet.tex',
    format: 'TEX',
    course: 'MATH 18.06',
    pagesOrLines: '128 LINES',
    updatedAt: '3D AGO',
  },
];

export const MOCK_TOOLS: StudentToolItem[] = [
  {
    id: 'tl-01',
    name: 'Focus Cadence',
    metric: '50 / 10',
    status: 'SESSION READY',
  },
  {
    id: 'tl-02',
    name: 'Term GPA Projection',
    metric: '3.92',
    status: '18.0 CREDITS',
  },
  {
    id: 'tl-03',
    name: 'LaTeX Scratchpad',
    metric: '24 MACROS',
    status: 'SYNCED LOCAL',
  },
];
