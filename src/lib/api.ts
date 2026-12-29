import {
  MOCK_NOTES,
  MOCK_REMINDERS,
  MOCK_TODOS,
  MOCK_YT_COURSES,
} from '../data/mockWorkspace';
import type {
  NoteDocument,
  ReminderItem,
  TodoItem,
  YtCourseItem,
} from '../types/workspace';

export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL?.trim() || 'http://localhost:8000';

export interface ApiStubResponse<T> {
  data: T;
  source: 'stub';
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

export const api = {
  baseUrl: API_BASE_URL,

  todos: {
    endpoint: buildApiUrl('/api/todos'),
    async list(): Promise<ApiStubResponse<TodoItem[]>> {
      return {
        data: MOCK_TODOS,
        source: 'stub',
        endpoint: this.endpoint,
      };
    },
  },

  reminders: {
    endpoint: buildApiUrl('/api/reminders'),
    async list(): Promise<ApiStubResponse<ReminderItem[]>> {
      return {
        data: MOCK_REMINDERS,
        source: 'stub',
        endpoint: this.endpoint,
      };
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
