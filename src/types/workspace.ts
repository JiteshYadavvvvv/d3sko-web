export type ModuleId =
  | 'overview'
  | 'todos'
  | 'reminders'
  | 'yt-timeline'
  | 'notes'
  | 'tools';

export interface ModuleDefinition {
  id: ModuleId;
  index: string;
  label: string;
  shortLabel: string;
  tagline: string;
}

export interface TodoItem {
  id: string;
  title: string;
  course: string;
  dueLabel: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
}

export interface ReminderItem {
  id: string;
  title: string;
  timestamp: string;
  countdown: string;
  category: 'exam' | 'submission' | 'session';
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
