import React, { createContext, useContext, useEffect, useState } from 'react';
import { Task, Activity, Status, Priority } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface BoardContextType {
  tasks: Task[];
  activities: Activity[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, newStatus: Status) => void;
  isLoading: boolean;
}

const BoardContext = createContext<BoardContextType | undefined>(undefined);

const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: '프로젝트 기획안 작성',
    description: '이번 분기 핵심 프로젝트 기획안 초안 작성하기',
    assignee: '김철수',
    priority: 'High',
    status: 'Todo',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: '디자인 시안 리뷰',
    description: '메인 페이지 디자인 시안 검토 및 피드백',
    assignee: '이영희',
    priority: 'Medium',
    status: 'InProgress',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'API 연동 테스트',
    description: '로그인 및 회원가입 API 연동 테스트 진행',
    assignee: '박민수',
    priority: 'Low',
    status: 'Done',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const BoardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load initial data (Simulate API fetch)
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const storedTasks = localStorage.getItem('kanban-tasks');
      const storedActivities = localStorage.getItem('kanban-activities');

      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      } else {
        setTasks(INITIAL_TASKS);
        localStorage.setItem('kanban-tasks', JSON.stringify(INITIAL_TASKS));
      }

      if (storedActivities) {
        setActivities(JSON.parse(storedActivities));
      }

      setIsLoading(false);
    };

    loadData();
  }, []);

  // Save to localStorage whenever tasks or activities change
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('kanban-tasks', JSON.stringify(tasks));
      localStorage.setItem('kanban-activities', JSON.stringify(activities));
    }
  }, [tasks, activities, isLoading]);

  const addActivity = (taskId: string, action: Activity['action'], details: string) => {
    const newActivity: Activity = {
      id: uuidv4(),
      taskId,
      action,
      details,
      timestamp: new Date().toISOString(),
    };
    setActivities(prev => [newActivity, ...prev]);
  };

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTasks(prev => [...prev, newTask]);
    addActivity(newTask.id, 'created', `Task "${newTask.title}" created`);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        const updatedTask = { ...task, ...updates, updatedAt: new Date().toISOString() };
        addActivity(id, 'updated', `Task "${task.title}" updated`);
        return updatedTask;
      }
      return task;
    }));
  };

  const deleteTask = (id: string) => {
    const taskToDelete = tasks.find(t => t.id === id);
    if (taskToDelete) {
      setTasks(prev => prev.filter(t => t.id !== id));
      addActivity(id, 'deleted', `Task "${taskToDelete.title}" deleted`);
    }
  };

  const moveTask = (id: string, newStatus: Status) => {
    setTasks(prev => prev.map(task => {
      if (task.id === id) {
         if (task.status === newStatus) return task;
         addActivity(id, 'moved', `Task "${task.title}" moved from ${task.status} to ${newStatus}`);
         return { ...task, status: newStatus, updatedAt: new Date().toISOString() };
      }
      return task;
    }));
  };

  return (
    <BoardContext.Provider value={{ tasks, activities, addTask, updateTask, deleteTask, moveTask, isLoading }}>
      {children}
    </BoardContext.Provider>
  );
};

export const useBoard = () => {
  const context = useContext(BoardContext);
  if (context === undefined) {
    throw new Error('useBoard must be used within a BoardProvider');
  }
  return context;
};
