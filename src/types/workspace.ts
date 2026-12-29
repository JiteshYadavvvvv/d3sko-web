export type ModuleId =
  | 'overview'
  | 'todos'
  | 'reminders'
  | 'yt-timeline'
  | 'notes'
  | 'tools'
  | 'about';

export interface ModuleDefinition {
  id: ModuleId;
  path: string;
  label: string;
}

export type TodoPriority = 'low' | 'medium' | 'high';
export type TodoFilter = 'all' | 'active' | 'completed' | 'high';

export interface TodoItem {
  id: string;
  title: string;
  tag: string;
  dueDate: string;
  priority: TodoPriority;
  completed: boolean;
  createdAt: string;
}

export interface CreateTodoInput {
  title: string;
  priority: TodoPriority;
  dueDate: string;
  tag?: string;
}

export type ReminderRepeat = 'none' | 'daily' | 'weekly';

export interface ReminderItem {
  id: string;
  title: string;
  remindAt: string;
  repeat: ReminderRepeat;
  dismissed: boolean;
  createdAt: string;
}

export interface CreateReminderInput {
  title: string;
  remindAt: string;
  repeat: ReminderRepeat;
}

export type VaultEntryType = 'note' | 'link' | 'pdf';
export type VaultFilter = 'all' | 'note' | 'link' | 'pdf';

export interface VaultItem {
  id: string;
  type: VaultEntryType;
  title: string;
  preview: string;
  content?: string;
  url?: string;
  domain?: string;
  fileName?: string;
  fileSizeBytes?: number;
  storageBucket?: 'd3sko-notes';
  storagePath?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoteInput {
  title: string;
  content: string;
}

export interface UpdateNoteInput {
  title: string;
  content: string;
}

export interface CreateLinkInput {
  url: string;
  title?: string;
}

export interface YtCourseItem {
  id: string;
  courseCode: string;
  title: string;
  instructor: string;
  completedLectures: number;
  totalLectures: number;
  currentTimestamp: string;
  nextTopic: string;
}

export interface StudentToolItem {
  id: string;
  name: string;
  metric: string;
  status: string;
}
