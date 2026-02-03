import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { Column } from '../components/Column';
import { ColumnType, Task, Priority } from '../types';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { FilterBar } from '../components/FilterBar';
import { ActivityLog } from '../components/ActivityLog';
import { TaskModal } from '../components/TaskModal';
import { Plus, ArrowLeft } from 'lucide-react';

const columns: ColumnType[] = [
  { id: 'Todo', title: '할 일' },
  { id: 'InProgress', title: '진행 중' },
  { id: 'Done', title: '완료' },
];

export const BoardPage: React.FC = () => {
  const { boardId } = useParams<{ boardId: string }>();
  const navigate = useNavigate();
  const { boards, tasks, addTask, updateTask, deleteTask, updateBoardLastViewed, isLoading } = useData();
  
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'All'>('All');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);

  const currentBoard = boards.find(b => b.id === boardId);

  useEffect(() => {
    if (boardId) {
      updateBoardLastViewed(boardId);
    }
  }, [boardId]);

  const boardTasks = useMemo(() => {
    return tasks.filter(t => t.boardId === boardId);
  }, [tasks, boardId]);

  const filteredTasks = useMemo(() => {
    return boardTasks.filter((task) => {
      const matchesAssignee = task.assignee.toLowerCase().includes(assigneeFilter.toLowerCase());
      const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
      return matchesAssignee && matchesPriority;
    });
  }, [boardTasks, assigneeFilter, priorityFilter]);

  const handleCreateTask = () => {
    setEditingTask(undefined);
    setIsModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleModalSubmit = (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'boardId' | 'isFavorite'>) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
    } else if (boardId) {
      addTask(boardId, data);
    }
  };

  if (isLoading) return <div className="p-8">Loading...</div>;
  
  if (!currentBoard) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh]">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">보드를 찾을 수 없습니다</h2>
        <button 
          onClick={() => navigate('/')}
          className="text-blue-600 hover:underline"
        >
          대시보드로 돌아가기
        </button>
      </div>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="h-full flex flex-col">
        <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/')}
              className="p-2 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{currentBoard.title}</h1>
              <p className="text-gray-500 text-sm">{currentBoard.description}</p>
            </div>
          </div>
          <button
            onClick={handleCreateTask}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium"
          >
            <Plus size={18} />
            새 업무 생성
          </button>
        </header>

        <FilterBar
          assigneeFilter={assigneeFilter}
          setAssigneeFilter={setAssigneeFilter}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
        />

        <div className="flex flex-col lg:flex-row gap-6 h-auto flex-1 overflow-x-auto pb-4 min-h-[500px]">
          {columns.map((col) => (
            <div key={col.id} className="flex-1 min-w-[300px]">
              <Column
                id={col.id}
                title={col.title}
                tasks={filteredTasks.filter((t) => t.status === col.id)}
                onTaskClick={handleEditTask}
              />
            </div>
          ))}
        </div>

        <div className="mt-8">
          <ActivityLog />
        </div>

        <TaskModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleModalSubmit}
          onDelete={deleteTask}
          initialData={editingTask}
        />
      </div>
    </DndProvider>
  );
};
