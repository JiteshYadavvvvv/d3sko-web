export type ModuleId =
  | 'overview'
  | 'todos'
  | 'reminders'
  | 'yt-timeline'
  | 'notes'
  | 'tools';

export interface ModuleDefinition {
  id: ModuleId;
  path: string;
  index: string;
  label: string;
  shortLabel: string;
  tagline: string;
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

export interface NoteDocument {
  id: string;
  title: string;
  format: 'PDF' | 'MD' | 'TEX';
  course: string;
  pagesOrLines: string;
  updatedAt: string;
}

export interface StudentToolItem {
  id: string;
  name: string;
  metric: string;
  status: string;
}
