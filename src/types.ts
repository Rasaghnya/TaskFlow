export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Subtask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  ownerId: string;
  isCompleted: boolean;
  priority: Priority;
  deadline?: string;
  tags: string[];
  sharedWith: string[];
  subtasks: Subtask[];
  pomodoro: {
    expectedPomodoros: number;
    completedPomodoros: number;
    totalTimeSpent: number;
  };
  recurring: {
    type: 'none' | 'daily' | 'weekly' | 'monthly';
    interval: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  xp: number;
  level: number;
  settings: {
    notificationEnabled: boolean;
    theme: string;
  };
}

export interface Quote {
  quote: string;
  author: string;
}
