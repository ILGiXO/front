export type Priority = 'High' | 'Medium' | 'Low';
export type Status = 'Todo' | 'InProgress' | 'Done';

export interface User {
  id: string;
  email: string;
  password?: string; // In real app, never store plain text
  name: string;
  avatar?: string;
}

export interface Board {
  id: string;
  title: string;
  description: string;
  ownerId: string;
  members: string[]; // List of user IDs who are members of this board
  createdAt: string;
  lastViewedAt?: string;
}

export interface Task {
  id: string;
  boardId: string; // Which board this task belongs to
  title: string;
  description: string;
  assignee: string; // For simplicity, storing name. In real app, use userId
  priority: Priority;
  status: Status;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Activity {
  id: string;
  boardId: string;
  taskId?: string;
  userId: string;
  userName: string;
  action: 'created' | 'updated' | 'moved' | 'deleted' | 'joined';
  details: string;
  timestamp: string;
}

export interface ColumnType {
  id: Status;
  title: string;
}
