import type {
  AitBranch,
  AitYear,
  ModuleDefinition,
  ReminderItem,
  StudentQuickLink,
  StudentToolItem,
  SyllabusCourse,
  TodoItem,
  VaultItem,
  YtCourseItem,
  YtQueueItem,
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
  { id: 'academics', path: '/academics', label: 'Academics' },
  { id: 'yt-timeline', path: '/yt', label: 'YT' },
  { id: 'notes', path: '/notes', label: 'Notes' },
  { id: 'tools', path: '/tools', label: 'Tools' },
  { id: 'about', path: '/about', label: 'About' },
];

export const ALL_MODULES: ModuleDefinition[] = [
  { id: 'overview', path: '/', label: 'Desk' },
  ...NAV_MODULES,
];

export const AIT_YEARS: AitYear[] = ['FE', 'SE', 'TE', 'BE'];
export const AIT_BRANCHES: AitBranch[] = ['CE', 'IT', 'E&TC', 'ME'];

export const AIT_STUDENT_LINKS: StudentQuickLink[] = [
  {
    id: 'sl-01',
    label: 'Department Syllabus PDFs',
    endpointPath: '/api/academics/syllabus-pdfs',
    targetModule: 'notes',
  },
  {
    id: 'sl-02',
    label: 'Exam Timetable',
    endpointPath: '/api/academics/exam-timetable',
    targetModule: 'reminders',
  },
  {
    id: 'sl-03',
    label: 'IEEE / Club Notes',
    endpointPath: '/api/academics/club-notes',
    targetModule: 'notes',
  },
  {
    id: 'sl-04',
    label: 'CGPA Target',
    endpointPath: '/api/academics/cgpa-target',
    targetModule: 'tools',
  },
];

const FE_NEP_COURSES: SyllabusCourse[] = [
  {
    code: '25FE-EM101',
    title: 'Engineering Mathematics-I',
    credits: 4,
    units: [
      {
        id: 'em1-u1',
        unitNumber: 'Unit I',
        title: 'Matrices, Rank & Linear Systems',
        hours: 9,
        completed: true,
        ytSlot: 'Gajendra Purohit · Matrices Lec 01-06',
        pdfSlot: 'NEP_EM1_Matrices_Notes.pdf',
      },
      {
        id: 'em1-u2',
        unitNumber: 'Unit II',
        title: 'Eigenvalues, Eigenvectors & Cayley-Hamilton',
        hours: 8,
        completed: false,
        ytSlot: 'MIT 18.06 · Strang Lec 21',
        pdfSlot: 'EM1_Eigen_Problems.pdf',
      },
      {
        id: 'em1-u3',
        unitNumber: 'Unit III',
        title: 'Differential Calculus & Mean Value Theorems',
        hours: 8,
        completed: false,
        ytSlot: '3Blue1Brown · Calculus Ch.04',
        pdfSlot: 'EM1_Taylor_Series.pdf',
      },
      {
        id: 'em1-u4',
        unitNumber: 'Unit IV',
        title: 'Partial Differentiation & Jacobians',
        hours: 9,
        completed: false,
        ytSlot: 'Khan Academy · Multivariable Partials',
        pdfSlot: 'EM1_Jacobian_Sheet.pdf',
      },
      {
        id: 'em1-u5',
        unitNumber: 'Unit V',
        title: 'Integral Calculus & Multiple Integrals',
        hours: 8,
        completed: false,
        ytSlot: 'Professor Leonard · Triple Integrals',
        pdfSlot: 'EM1_Multiple_Integrals.pdf',
      },
    ],
  },
  {
    code: '25FE-CS102',
    title: 'Object Oriented Programming',
    credits: 3,
    units: [
      {
        id: 'oop-u1',
        unitNumber: 'Unit I',
        title: 'Classes, Objects & Memory Model',
        hours: 7,
        completed: true,
        ytSlot: 'Cherno C++ · Classes & Pointers',
        pdfSlot: 'OOP_Unit1_Memory.pdf',
      },
      {
        id: 'oop-u2',
        unitNumber: 'Unit II',
        title: 'Inheritance, Polymorphism & Virtual Tables',
        hours: 8,
        completed: false,
        ytSlot: 'Cherno C++ · Virtual Functions',
        pdfSlot: 'OOP_VTable_Guide.pdf',
      },
      {
        id: 'oop-u3',
        unitNumber: 'Unit III',
        title: 'Templates, Generics & STL Containers',
        hours: 7,
        completed: false,
        ytSlot: 'Striver · C++ STL One Shot',
        pdfSlot: 'OOP_STL_Cheatsheet.pdf',
      },
      {
        id: 'oop-u4',
        unitNumber: 'Unit IV',
        title: 'Exception Handling & File Streams',
        hours: 6,
        completed: false,
        ytSlot: 'CodeBeauty · File I/O Streams',
        pdfSlot: 'OOP_Streams_Lab.pdf',
      },
    ],
  },
  {
    code: '25FE-DT103',
    title: 'Design Thinking & Idea Lab',
    credits: 2,
    units: [
      {
        id: 'dt-u1',
        unitNumber: 'Unit I',
        title: 'Empathy Mapping & Problem Framing',
        hours: 6,
        completed: true,
        ytSlot: 'Stanford d.school · Field Empathy',
        pdfSlot: 'DT_Empathy_Canvas.pdf',
      },
      {
        id: 'dt-u2',
        unitNumber: 'Unit II',
        title: 'Rapid Ideation, Wireframing & Prototyping',
        hours: 7,
        completed: false,
        ytSlot: 'NN/g · Rapid Paper Prototyping',
        pdfSlot: 'DT_Prototype_Log.pdf',
      },
      {
        id: 'dt-u3',
        unitNumber: 'Unit III',
        title: 'Usability Testing & Iteration Loops',
        hours: 6,
        completed: false,
        ytSlot: 'Y Combinator · User Interviews',
        pdfSlot: 'DT_Testing_Rubric.pdf',
      },
    ],
  },
  {
    code: '25FE-HS104',
    title: 'Constitution of India',
    credits: 1,
    units: [
      {
        id: 'coi-u1',
        unitNumber: 'Unit I',
        title: 'Preamble, Fundamental Rights & Duties',
        hours: 5,
        completed: false,
        ytSlot: 'Finology · Articles 12-35 Breakdown',
        pdfSlot: 'COI_Part_III_Summary.pdf',
      },
      {
        id: 'coi-u2',
        unitNumber: 'Unit II',
        title: 'Union Executive, Parliament & Federal Structure',
        hours: 5,
        completed: false,
        ytSlot: 'StudyIQ · Parliamentary System',
        pdfSlot: 'COI_Union_Federal.pdf',
      },
      {
        id: 'coi-u3',
        unitNumber: 'Unit III',
        title: 'Directive Principles & Constitutional Amendments',
        hours: 4,
        completed: false,
        ytSlot: 'Finology · Key Amendments',
        pdfSlot: 'COI_Amendments_List.pdf',
      },
    ],
  },
];

export function getSeededSyllabus(year: AitYear, branch: AitBranch): SyllabusCourse[] {
  if (year === 'FE') return FE_NEP_COURSES;

  const prefix = `25${year}-${branch === 'E&TC' ? 'ET' : branch}`;
  return [
    {
      code: `${prefix}301`,
      title: `${branch} Core Architecture & Systems (${year})`,
      credits: 4,
      units: [
        {
          id: `${year}-${branch}-u1`,
          unitNumber: 'Unit I',
          title: 'Foundations, Models & Formal Specification',
          hours: 8,
          completed: false,
          ytSlot: `NPTEL · ${branch} Lecture Series 01`,
          pdfSlot: `${year}_${branch}_Unit1.pdf`,
        },
        {
          id: `${year}-${branch}-u2`,
          unitNumber: 'Unit II',
          title: 'Optimization, Throughput & Design Tradeoffs',
          hours: 8,
          completed: false,
          ytSlot: `MIT OCW · ${branch} Seminar`,
          pdfSlot: `${year}_${branch}_Unit2.pdf`,
        },
        {
          id: `${year}-${branch}-u3`,
          unitNumber: 'Unit III',
          title: 'Applied Laboratory & Capstone Synthesis',
          hours: 8,
          completed: false,
          ytSlot: `AIT Lab Walkthrough · ${year}`,
          pdfSlot: `${year}_${branch}_LabManual.pdf`,
        },
      ],
    },
    {
      code: `${prefix}302`,
      title: `${branch} Applied Computation & Electives`,
      credits: 3,
      units: [
        {
          id: `${year}-${branch}-e1`,
          unitNumber: 'Unit I',
          title: 'Algorithmic Modeling & Numerical Methods',
          hours: 7,
          completed: false,
          ytSlot: 'Stanford CS · Numerical Foundations',
          pdfSlot: `${year}_${branch}_Elective1.pdf`,
        },
        {
          id: `${year}-${branch}-e2`,
          unitNumber: 'Unit II',
          title: 'Project Evaluation & Research Paper Review',
          hours: 7,
          completed: false,
          ytSlot: 'IEEE Xplore · Paper Reading Guide',
          pdfSlot: `${year}_${branch}_Elective2.pdf`,
        },
      ],
    },
  ];
}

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

export const MOCK_YT_QUEUE: YtQueueItem[] = [
  {
    id: 'ytq-01',
    videoId: 'fNk_zzaMoSs',
    title: '3Blue1Brown — Vectors & Linear Combinations',
    url: 'https://www.youtube.com/watch?v=fNk_zzaMoSs',
    thumbnailUrl: 'https://i.ytimg.com/vi/fNk_zzaMoSs/hqdefault.jpg',
    embedUrl: 'https://www.youtube-nocookie.com/embed/fNk_zzaMoSs',
    deadlineAt: offsetDateTimeIso(0, 22, 30),
    completed: false,
    createdAt: offsetDateTimeIso(-1, 10, 0),
  },
  {
    id: 'ytq-02',
    videoId: '7K1sB05pE0A',
    title: 'MIT 18.06 — Elimination with Matrices',
    url: 'https://www.youtube.com/watch?v=7K1sB05pE0A',
    thumbnailUrl: 'https://i.ytimg.com/vi/7K1sB05pE0A/hqdefault.jpg',
    embedUrl: 'https://www.youtube-nocookie.com/embed/7K1sB05pE0A',
    deadlineAt: offsetDateTimeIso(2, 18, 0),
    completed: false,
    createdAt: offsetDateTimeIso(-2, 14, 0),
  },
  {
    id: 'ytq-03',
    videoId: 'aircAruvnKk',
    title: 'Neural Networks — Backpropagation Intuition',
    url: 'https://www.youtube.com/watch?v=aircAruvnKk',
    thumbnailUrl: 'https://i.ytimg.com/vi/aircAruvnKk/hqdefault.jpg',
    embedUrl: 'https://www.youtube-nocookie.com/embed/aircAruvnKk',
    deadlineAt: offsetDateTimeIso(-1, 20, 0),
    completed: true,
    createdAt: offsetDateTimeIso(-3, 11, 30),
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
