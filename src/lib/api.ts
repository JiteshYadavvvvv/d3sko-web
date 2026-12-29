import {
  MOCK_NOTES,
  MOCK_REMINDERS,
  MOCK_TODOS,
  MOCK_YT_COURSES,
} from '../data/mockWorkspace';
import type {
  CreateReminderInput,
  CreateTodoInput,
  NoteDocument,
  ReminderItem,
  TodoItem,
  YtCourseItem,
} from '../types/workspace';

const TODOS_STORAGE_KEY = 'd3sko:todos:v2';
const REMINDERS_STORAGE_KEY = 'd3sko:reminders:v1';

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

  notes: {
    endpoint: buildApiUrl('/api/notes'),
    async list(): Promise<ApiStubResponse<NoteDocument[]>> {
      return {
        data: MOCK_NOTES,
        source: 'stub',
        endpoint: this.endpoint,
      };
    },
  },
} as const;
