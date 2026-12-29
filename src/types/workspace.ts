export type ModuleId =
  | 'overview'
  | 'todos'
  | 'reminders'
  | 'academics'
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

export type AitYear = 'FE' | 'SE' | 'TE' | 'BE';
export type AitBranch = 'CE' | 'IT' | 'E&TC' | 'ME';

export interface SyllabusUnit {
  id: string;
  unitNumber: string;
  title: string;
  hours: number;
  completed: boolean;
  ytSlot: string;
  pdfSlot: string;
}

export interface SyllabusCourse {
  code: string;
  title: string;
  credits: number;
  units: SyllabusUnit[];
}

export interface StudentQuickLink {
  id: string;
  label: string;
  endpointPath: string;
  targetModule?: ModuleId;
}

export type YtFilter = 'all' | 'due-soon' | 'overdue' | 'completed';

export interface YtQueueItem {
  id: string;
  videoId: string;
  title: string;
  url: string;
  thumbnailUrl: string;
  embedUrl: string;
  deadlineAt: string;
  completed: boolean;
  createdAt: string;
}

export interface CreateYtQueueInput {
  url: string;
  title?: string;
  deadlineAt: string;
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
