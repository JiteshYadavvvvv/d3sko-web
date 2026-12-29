import type {
  ModuleDefinition,
  ReminderItem,
  StudentToolItem,
  TodoItem,
  VaultItem,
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

export const MOCK_VAULT_ITEMS: VaultItem[] = [
  {
    id: 'vt-01',
    type: 'note',
    title: 'Raft Leader Completeness Invariant',
    preview:
      'Any leader elected in term T holds every committed entry from terms < T via log up-to-date voting.',
    content:
      'Any leader elected in term T holds every committed entry from terms < T.\n\n1. Election restriction ensures a candidate cannot win majority without at least as up-to-date a log as every voter in its quorum.\n2. Two majorities always intersect in at least one server.\n3. By induction on term number, the log matching property holds across all committed indices.',
    createdAt: offsetDateTimeIso(-1, 14, 20),
    updatedAt: offsetDateTimeIso(0, 11, 10),
  },
  {
    id: 'vt-02',
    type: 'link',
    title: 'Attention Is All You Need — Paper',
    preview: 'arxiv.org',
    url: 'https://arxiv.org/abs/1706.03762',
    domain: 'arxiv.org',
    createdAt: offsetDateTimeIso(-2, 16, 0),
    updatedAt: offsetDateTimeIso(-2, 16, 0),
  },
  {
    id: 'vt-03',
    type: 'note',
    title: 'Singular Value Decomposition Intuition',
    preview:
      'Every linear map A = U Σ V^T decomposes into rotation in domain, axis scaling, and rotation in codomain.',
    content:
      'Every matrix A (m x n) factors as U Σ V^T.\n\n- Right singular vectors V: orthonormal basis for row space and null space.\n- Left singular vectors U: orthonormal basis for column space and left null space.\n- Best rank-k Frobenius approximation keeps the top k singular values.',
    createdAt: offsetDateTimeIso(-3, 9, 45),
    updatedAt: offsetDateTimeIso(-1, 18, 30),
  },
  {
    id: 'vt-04',
    type: 'link',
    title: 'MIT 18.06 Linear Algebra Lectures',
    preview: 'ocw.mit.edu',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/',
    domain: 'ocw.mit.edu',
    createdAt: offsetDateTimeIso(-5, 10, 15),
    updatedAt: offsetDateTimeIso(-5, 10, 15),
  },
  {
    id: 'vt-05',
    type: 'pdf',
    title: 'Boyd Convex Optimization Ch.04',
    preview: 'Boyd_Convex_Optimization_Ch04.pdf · 1.8 MB',
    fileName: 'Boyd_Convex_Optimization_Ch04.pdf',
    fileSizeBytes: 1887436,
    storageBucket: 'd3sko-notes',
    storagePath: 'd3sko-notes/Boyd_Convex_Optimization_Ch04.pdf',
    createdAt: offsetDateTimeIso(-4, 15, 0),
    updatedAt: offsetDateTimeIso(-4, 15, 0),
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
