import {
  AIT_STUDENT_LINKS,
  MOCK_REMINDERS,
  MOCK_TODOS,
  MOCK_VAULT_ITEMS,
  MOCK_YT_COURSES,
  MOCK_YT_QUEUE,
  getSeededSyllabus,
} from '../data/mockWorkspace';
import type {
  AitBranch,
  AitYear,
  CreateLinkInput,
  CreateNoteInput,
  CreateReminderInput,
  CreateTodoInput,
  CreateYtQueueInput,
  ReminderItem,
  StudentQuickLink,
  SyllabusCourse,
  TodoItem,
  UpdateNoteInput,
  VaultItem,
  YtCourseItem,
  YtQueueItem,
} from '../types/workspace';
import { parseYouTubeUrl } from './youtube';

const TODOS_STORAGE_KEY = 'd3sko:todos:v2';
const REMINDERS_STORAGE_KEY = 'd3sko:reminders:v1';
const NOTES_STORAGE_KEY = 'd3sko:notes:v1';
const ACADEMICS_STORAGE_KEY = 'd3sko:academics:v1';
const YT_QUEUE_STORAGE_KEY = 'd3sko:yt-queue:v1';

const pdfSessionUrls = new Map<string, string>();

export const API_BASE_URL: string =
  import.meta.env.NEXT_PUBLIC_API_URL?.trim() ||
  import.meta.env.VITE_API_URL?.trim() ||
  'http://localhost:8000';

export interface ApiStubResponse<T> {
  data: T;
  source: 'stub' | 'local';
  endpoint: string;
}

export function buildApiUrl(path: string): string {
  const normalizedBase = API_BASE_URL.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

export async function requestJson<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(buildApiUrl(path), {
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    ...init,
  });

  if (!response.ok) {
    throw new Error(`API ${response.status}: ${response.statusText}`);
  }

  return (await response.json()) as T;
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}`;
}

export function extractDomain(rawUrl: string): {
  normalizedUrl: string;
  domain: string;
} {
  const trimmed = rawUrl.trim();
  const normalizedUrl = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(normalizedUrl);
    return {
      normalizedUrl: parsed.href,
      domain: parsed.hostname.replace(/^www\./i, ''),
    };
  } catch {
    return {
      normalizedUrl,
      domain: trimmed.split('/')[0] || 'link',
    };
  }
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return 'PDF';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function buildPreview(content: string): string {
  const singleLine = content.replace(/\s+/g, ' ').trim();
  if (!singleLine) return 'Empty note';
  return singleLine.length > 110 ? `${singleLine.slice(0, 110)}…` : singleLine;
}

type SyllabusStore = Record<string, SyllabusCourse[]>;

function syllabusKey(year: AitYear, branch: AitBranch): string {
  return `${year}:${branch}`;
}

export const api = {
  baseUrl: API_BASE_URL,

  todos: {
    endpoint: buildApiUrl('/api/todos'),

    listSync(): TodoItem[] {
      return readStorage<TodoItem[]>(TODOS_STORAGE_KEY, MOCK_TODOS);
    },

    async list(): Promise<ApiStubResponse<TodoItem[]>> {
      return {
        data: this.listSync(),
        source: 'local',
        endpoint: this.endpoint,
      };
    },

    async create(input: CreateTodoInput): Promise<TodoItem> {
      const current = this.listSync();
      const created: TodoItem = {
        id: createId('td'),
        title: input.title.trim(),
        priority: input.priority,
        dueDate: input.dueDate,
        tag: input.tag?.trim() || 'GENERAL',
        completed: false,
        createdAt: new Date().toISOString(),
      };
      const next = [created, ...current];
      writeStorage(TODOS_STORAGE_KEY, next);
      return created;
    },

    async toggle(id: string): Promise<TodoItem[]> {
      const next = this.listSync().map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      );
      writeStorage(TODOS_STORAGE_KEY, next);
      return next;
    },

    async remove(id: string): Promise<TodoItem[]> {
      const next = this.listSync().filter((item) => item.id !== id);
      writeStorage(TODOS_STORAGE_KEY, next);
      return next;
    },
  },

  reminders: {
    endpoint: buildApiUrl('/api/reminders'),

    listSync(): ReminderItem[] {
      return readStorage<ReminderItem[]>(REMINDERS_STORAGE_KEY, MOCK_REMINDERS);
    },

    async list(): Promise<ApiStubResponse<ReminderItem[]>> {
      return {
        data: this.listSync(),
        source: 'local',
        endpoint: this.endpoint,
      };
    },

    async create(input: CreateReminderInput): Promise<ReminderItem> {
      const current = this.listSync();
      const created: ReminderItem = {
        id: createId('rm'),
        title: input.title.trim(),
        remindAt: new Date(input.remindAt).toISOString(),
        repeat: input.repeat,
        dismissed: false,
        createdAt: new Date().toISOString(),
      };
      const next = [created, ...current];
      writeStorage(REMINDERS_STORAGE_KEY, next);
      return created;
    },

    async toggleDismiss(id: string): Promise<ReminderItem[]> {
      const next = this.listSync().map((item) =>
        item.id === id ? { ...item, dismissed: !item.dismissed } : item,
      );
      writeStorage(REMINDERS_STORAGE_KEY, next);
      return next;
    },

    async remove(id: string): Promise<ReminderItem[]> {
      const next = this.listSync().filter((item) => item.id !== id);
      writeStorage(REMINDERS_STORAGE_KEY, next);
      return next;
    },
  },

  academics: {
    endpoint: buildApiUrl('/api/academics/syllabus'),

    getSyllabusSync(year: AitYear, branch: AitBranch): SyllabusCourse[] {
      const store = readStorage<SyllabusStore>(ACADEMICS_STORAGE_KEY, {});
      const key = syllabusKey(year, branch);
      if (store[key]) return store[key];
      const seeded = getSeededSyllabus(year, branch);
      writeStorage(ACADEMICS_STORAGE_KEY, { ...store, [key]: seeded });
      return seeded;
    },

    async list(
      year: AitYear,
      branch: AitBranch,
    ): Promise<ApiStubResponse<SyllabusCourse[]>> {
      return {
        data: this.getSyllabusSync(year, branch),
        source: 'local',
        endpoint: `${this.endpoint}?year=${year}&branch=${encodeURIComponent(branch)}`,
      };
    },

    async toggleUnit(
      year: AitYear,
      branch: AitBranch,
      courseCode: string,
      unitId: string,
    ): Promise<SyllabusCourse[]> {
      const store = readStorage<SyllabusStore>(ACADEMICS_STORAGE_KEY, {});
      const key = syllabusKey(year, branch);
      const current = this.getSyllabusSync(year, branch);
      const next = current.map((course) =>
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
      );
      writeStorage(ACADEMICS_STORAGE_KEY, { ...store, [key]: next });
      return next;
    },

    async saveSyllabus(
      year: AitYear,
      branch: AitBranch,
      courses: SyllabusCourse[],
    ): Promise<SyllabusCourse[]> {
      const store = readStorage<SyllabusStore>(ACADEMICS_STORAGE_KEY, {});
      const key = syllabusKey(year, branch);
      writeStorage(ACADEMICS_STORAGE_KEY, { ...store, [key]: courses });
      return courses;
    },

    async resetSyllabus(
      year: AitYear,
      branch: AitBranch,
    ): Promise<SyllabusCourse[]> {
      const store = readStorage<SyllabusStore>(ACADEMICS_STORAGE_KEY, {});
      const key = syllabusKey(year, branch);
      const seeded = getSeededSyllabus(year, branch);
      writeStorage(ACADEMICS_STORAGE_KEY, { ...store, [key]: seeded });
      return seeded;
    },

    studentLinks(): (StudentQuickLink & { endpoint: string })[] {
      return AIT_STUDENT_LINKS.map((link) => ({
        ...link,
        endpoint: buildApiUrl(link.endpointPath),
      }));
    },
  },

  ytCourses: {
    endpoint: buildApiUrl('/api/yt-courses'),
    async list(): Promise<ApiStubResponse<YtCourseItem[]>> {
      return {
        data: MOCK_YT_COURSES,
        source: 'stub',
        endpoint: this.endpoint,
      };
    },
  },

  ytQueue: {
    endpoint: buildApiUrl('/api/yt-queue'),

    listSync(): YtQueueItem[] {
      return readStorage<YtQueueItem[]>(YT_QUEUE_STORAGE_KEY, MOCK_YT_QUEUE);
    },

    async list(): Promise<ApiStubResponse<YtQueueItem[]>> {
      return {
        data: this.listSync(),
        source: 'local',
        endpoint: this.endpoint,
      };
    },

    async create(input: CreateYtQueueInput): Promise<YtQueueItem> {
      const parsed = parseYouTubeUrl(input.url);
      if (!parsed) {
        throw new Error('Invalid YouTube URL');
      }
      const created: YtQueueItem = {
        id: createId('ytq'),
        videoId: parsed.videoId,
        title: input.title?.trim() || `YouTube Lecture (${parsed.videoId})`,
        url: parsed.watchUrl,
        thumbnailUrl: parsed.thumbnailUrl,
        embedUrl: parsed.embedUrl,
        deadlineAt: new Date(input.deadlineAt).toISOString(),
        completed: false,
        createdAt: new Date().toISOString(),
      };
      const next = [created, ...this.listSync()];
      writeStorage(YT_QUEUE_STORAGE_KEY, next);
      return created;
    },

    async toggle(id: string): Promise<YtQueueItem[]> {
      const next = this.listSync().map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      );
      writeStorage(YT_QUEUE_STORAGE_KEY, next);
      return next;
    },

    async remove(id: string): Promise<YtQueueItem[]> {
      const next = this.listSync().filter((item) => item.id !== id);
      writeStorage(YT_QUEUE_STORAGE_KEY, next);
      return next;
    },
  },

  notes: {
    endpoint: buildApiUrl('/api/notes'),
    storageBucket: 'd3sko-notes' as const,

    listSync(): VaultItem[] {
      return readStorage<VaultItem[]>(NOTES_STORAGE_KEY, MOCK_VAULT_ITEMS);
    },

    async list(): Promise<ApiStubResponse<VaultItem[]>> {
      return {
        data: this.listSync(),
        source: 'local',
        endpoint: this.endpoint,
      };
    },

    async createNote(input: CreateNoteInput): Promise<VaultItem> {
      const now = new Date().toISOString();
      const created: VaultItem = {
        id: createId('vt'),
        type: 'note',
        title: input.title.trim() || 'Untitled Note',
        content: input.content,
        preview: buildPreview(input.content),
        createdAt: now,
        updatedAt: now,
      };
      const next = [created, ...this.listSync()];
      writeStorage(NOTES_STORAGE_KEY, next);
      return created;
    },

    async updateNote(id: string, input: UpdateNoteInput): Promise<VaultItem[]> {
      const now = new Date().toISOString();
      const next = this.listSync().map((item) =>
        item.id === id
          ? {
              ...item,
              title: input.title.trim() || 'Untitled Note',
              content: input.content,
              preview: buildPreview(input.content),
              updatedAt: now,
            }
          : item,
      );
      writeStorage(NOTES_STORAGE_KEY, next);
      return next;
    },

    async createLink(input: CreateLinkInput): Promise<VaultItem> {
      const { normalizedUrl, domain } = extractDomain(input.url);
      const now = new Date().toISOString();
      const created: VaultItem = {
        id: createId('vt'),
        type: 'link',
        title: input.title?.trim() || domain.toUpperCase(),
        preview: domain,
        url: normalizedUrl,
        domain,
        createdAt: now,
        updatedAt: now,
      };
      const next = [created, ...this.listSync()];
      writeStorage(NOTES_STORAGE_KEY, next);
      return created;
    },

    async uploadPdf(file: File): Promise<VaultItem> {
      const id = createId('vt');
      const now = new Date().toISOString();
      const objectUrl = URL.createObjectURL(file);
      pdfSessionUrls.set(id, objectUrl);

      const cleanTitle = file.name.replace(/\.pdf$/i, '');
      const created: VaultItem = {
        id,
        type: 'pdf',
        title: cleanTitle,
        preview: `${file.name} · ${formatFileSize(file.size)}`,
        fileName: file.name,
        fileSizeBytes: file.size,
        storageBucket: this.storageBucket,
        storagePath: `${this.storageBucket}/${id}/${file.name}`,
        createdAt: now,
        updatedAt: now,
      };
      const next = [created, ...this.listSync()];
      writeStorage(NOTES_STORAGE_KEY, next);
      return created;
    },

    attachPdfSessionFile(id: string, file: File): string {
      const existing = pdfSessionUrls.get(id);
      if (existing) URL.revokeObjectURL(existing);
      const objectUrl = URL.createObjectURL(file);
      pdfSessionUrls.set(id, objectUrl);
      return objectUrl;
    },

    getPdfObjectUrl(id: string): string | null {
      return pdfSessionUrls.get(id) ?? null;
    },

    async remove(id: string): Promise<VaultItem[]> {
      const existingUrl = pdfSessionUrls.get(id);
      if (existingUrl) {
        URL.revokeObjectURL(existingUrl);
        pdfSessionUrls.delete(id);
      }
      const next = this.listSync().filter((item) => item.id !== id);
      writeStorage(NOTES_STORAGE_KEY, next);
      return next;
    },
  },
} as const;
