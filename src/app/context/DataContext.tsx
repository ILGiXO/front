import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { Task, Activity, Status, Board, User } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from './AuthContext';

interface DataContextType {
  boards: Board[];
  tasks: Task[];
  activities: Activity[];
  allUsers: User[]; // 현재 사용자 포함한 모든 사용자
  
  // Board Actions
  addBoard: (title: string, description: string, members: string[]) => void;
  updateBoardLastViewed: (boardId: string) => void;
  
  // Task Actions
  addTask: (boardId: string, task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'boardId' | 'isFavorite'>) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  moveTask: (taskId: string, newStatus: Status) => void;
  toggleFavorite: (taskId: string) => void;
  
  isLoading: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const INITIAL_BOARDS: Board[] = [
  {
    id: 'board-1',
    title: '웹 서비스 런칭',
    description: '2024년 1분기 웹 서비스 런칭을 위한 프로젝트 메인 보드',
    ownerId: 'user-1',
    members: ['user-2', 'user-3'], // Initial members
    createdAt: new Date().toISOString(),
    lastViewedAt: new Date().toISOString(),
  }
];

export const MOCK_USERS: User[] = [
  { id: 'user-2', name: '김철수', email: 'kim@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=kim' },
  { id: 'user-3', name: '이영희', email: 'lee@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lee' },
  { id: 'user-4', name: '박민수', email: 'park@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=park' },
  { id: 'user-5', name: '최지우', email: 'choi@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=choi' },
  { id: 'user-6', name: '정우성', email: 'jung@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jung' },
];

const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    boardId: 'board-1',
    title: '프로젝트 기획안 작성',
    description: '이번 분기 핵심 프로젝트 기획안 초안 작성하기',
    assignee: '김철수',
    priority: 'High',
    status: 'Todo',
    isFavorite: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    boardId: 'board-1',
    title: '디자인 시안 리뷰',
    description: '메인 페이지 디자인 시안 검토 및 피드백',
    assignee: '이영희',
    priority: 'Medium',
    status: 'InProgress',
    isFavorite: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    boardId: 'board-1',
    title: 'API 연동 테스트',
    description: '로그인 및 회원가입 API 연동 테스트 진행',
    assignee: '박민수',
    priority: 'Low',
    status: 'Done',
    isFavorite: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [boards, setBoards] = useState<Board[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 현재 로그인한 사용자를 포함한 전체 사용자 목록
  const allUsers = useMemo(() => {
    const users = [...MOCK_USERS];
    if (user && !users.find(u => u.email === user.email)) {
      users.push({
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`
      });
    }
    return users;
  }, [user]);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 300)); // Simulate delay
      
      const storedBoards = localStorage.getItem('kanban-boards');
      const storedTasks = localStorage.getItem('kanban-tasks');
      const storedActivities = localStorage.getItem('kanban-activities');

      if (storedBoards) setBoards(JSON.parse(storedBoards));
      else {
        setBoards(INITIAL_BOARDS);
        localStorage.setItem('kanban-boards', JSON.stringify(INITIAL_BOARDS));
      }

      if (storedTasks) setTasks(JSON.parse(storedTasks));
      else {
        setTasks(INITIAL_TASKS);
        localStorage.setItem('kanban-tasks', JSON.stringify(INITIAL_TASKS));
      }

      if (storedActivities) setActivities(JSON.parse(storedActivities));

      setIsLoading(false);
    };

    loadData();
  }, []);

  // Sync with LocalStorage
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('kanban-boards', JSON.stringify(boards));
      localStorage.setItem('kanban-tasks', JSON.stringify(tasks));
      localStorage.setItem('kanban-activities', JSON.stringify(activities));
    }
  }, [boards, tasks, activities, isLoading]);

  const addActivity = (boardId: string, action: Activity['action'], details: string) => {
    if (!user) return;
    const newActivity: Activity = {
      id: uuidv4(),
      boardId,
      userId: user.id,
      userName: user.name,
      action,
      details,
      timestamp: new Date().toISOString(),
    };
    setActivities(prev => [newActivity, ...prev]);
  };

  const addBoard = (title: string, description: string, members: string[]) => {
    if (!user) return;
    const newBoardId = uuidv4();
    
    // 현재 로그인한 사용자의 ID 찾기
    let currentUserMockId = allUsers.find(u => u.email === user.email)?.id || user.id;
    
    // 멤버 목록에 현재 사용자를 추가 (중복 방지)
    const allMembers = [...new Set([currentUserMockId, ...members])];
    
    const newBoard: Board = {
      id: newBoardId,
      title,
      description,
      ownerId: user.id,
      members: allMembers,
      createdAt: new Date().toISOString(),
      lastViewedAt: new Date().toISOString(),
    };
    setBoards(prev => [newBoard, ...prev]);
    
    // Add activity for board creation
    const creationActivity: Activity = {
      id: uuidv4(),
      boardId: newBoardId,
      userId: user.id,
      userName: user.name,
      action: 'created',
      details: `보드 "${title}" 생성됨 (멤버 ${allMembers.length}명 초대)`,
      timestamp: new Date().toISOString(),
    };
    setActivities(prev => [creationActivity, ...prev]);
  };

  const updateBoardLastViewed = (boardId: string) => {
    setBoards(prev => prev.map(b => b.id === boardId ? { ...b, lastViewedAt: new Date().toISOString() } : b));
  };

  const addTask = (boardId: string, taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'boardId' | 'isFavorite'>) => {
    const newTask: Task = {
      ...taskData,
      id: uuidv4(),
      boardId,
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTasks(prev => [...prev, newTask]);
    addActivity(boardId, 'created', `업무 "${newTask.title}" 생성됨`);
  };

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        const updatedTask = { ...task, ...updates, updatedAt: new Date().toISOString() };
        addActivity(task.boardId, 'updated', `업무 "${task.title}" 수정됨`);
        return updatedTask;
      }
      return task;
    }));
  };

  const deleteTask = (taskId: string) => {
    const taskToDelete = tasks.find(t => t.id === taskId);
    if (taskToDelete) {
      setTasks(prev => prev.filter(t => t.id !== taskId));
      addActivity(taskToDelete.boardId, 'deleted', `업무 "${taskToDelete.title}" 삭제됨`);
    }
  };

  const moveTask = (taskId: string, newStatus: Status) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
         if (task.status === newStatus) return task;
         const updatedTask = { ...task, status: newStatus, updatedAt: new Date().toISOString() };
         addActivity(task.boardId, 'moved', `업무 "${task.title}" 상태 변경: ${newStatus}`);
         return updatedTask;
      }
      return task;
    }));
  };

  const toggleFavorite = (taskId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, isFavorite: !t.isFavorite } : t));
  };

  return (
    <DataContext.Provider value={{ 
      boards, tasks, activities, allUsers, 
      addBoard, updateBoardLastViewed, 
      addTask, updateTask, deleteTask, moveTask, toggleFavorite,
      isLoading 
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};