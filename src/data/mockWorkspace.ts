import type {
  ModuleDefinition,
  NoteDocument,
  ReminderItem,
  StudentToolItem,
  TodoItem,
  YtCourseItem,
} from '../types/workspace';

export const MODULES: ModuleDefinition[] = [
  {
    id: 'overview',
    index: '01',
    label: 'Overview',
    shortLabel: 'Overview',
    tagline: 'Editorial command surface for coursework, lectures, and deep focus.',
  },
  {
    id: 'todos',
    index: '02',
    label: 'To-Do',
    shortLabel: 'To-Do',
    tagline: 'Weighted task queue sorted by academic urgency and cognitive load.',
  },
  {
    id: 'reminders',
    index: '03',
    label: 'Reminders',
    shortLabel: 'Reminders',
    tagline: 'Time-boxed deadlines, lab cutoffs, and spaced-repetition checkpoints.',
  },
  {
    id: 'yt-timeline',
    index: '04',
    label: 'YT Timeline',
    shortLabel: 'YT Timeline',
    tagline: 'Timestamped lecture arcs, syllabus tracking, and playback resumes.',
  },
  {
    id: 'notes',
    index: '05',
    label: 'Notes & PDFs',
    shortLabel: 'Notes',
    tagline: 'Markdown synthesis paired with annotated textbooks and problem sheets.',
  },
  {
    id: 'tools',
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
    course: 'CS 341',
    dueLabel: 'TODAY 23:59',
    priority: 'high',
    completed: false,
  },
  {
    id: 'td-02',
    title: 'Problem Set 07 — Singular Value Decomposition',
    course: 'MATH 18.06',
    dueLabel: 'TOMORROW',
    priority: 'high',
    completed: false,
  },
  {
    id: 'td-03',
    title: 'Annotate Transformer KV-cache memory bounds',
    course: 'CS 229',
    dueLabel: 'JAN 02',
    priority: 'medium',
    completed: true,
  },
  {
    id: 'td-04',
    title: 'Refactor slab allocator free-list coalescing',
    course: 'SYS 410',
    dueLabel: 'JAN 04',
    priority: 'low',
    completed: false,
  },
];

export const MOCK_REMINDERS: ReminderItem[] = [
  {
    id: 'rm-01',
    title: 'Distributed Systems Oral Check-in',
    timestamp: '20:30 IST',
    countdown: 'IN 01H 27M',
    category: 'session',
  },
  {
    id: 'rm-02',
    title: 'Linear Algebra PSet 07 Portal Lock',
    timestamp: 'DEC 30 // 18:00',
    countdown: 'IN 22H 57M',
    category: 'submission',
  },
  {
    id: 'rm-03',
    title: 'Database Internals Midterm Review',
    timestamp: 'JAN 03 // 10:00',
    countdown: 'IN 04D 14H',
    category: 'exam',
  },
  {
    id: 'rm-04',
    title: 'Seminar Paper Critique Upload',
    timestamp: 'JAN 05 // 23:59',
    countdown: 'IN 06D 04H',
    category: 'submission',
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
