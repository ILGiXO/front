import React, { useState, useMemo } from 'react';
import { useBoard } from '../context/BoardContext';
import { Column } from './Column';
import { ColumnType, Task, Priority } from '../types';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { FilterBar } from './FilterBar';
import { ActivityLog } from './ActivityLog';
import { TaskModal } from './TaskModal';
import { Plus } from 'lucide-react';

const columns: ColumnType[] = [
  { id: 'Todo', title: '할 일' },
  { id: 'InProgress', title: '진행 중' },
  { id: 'Done', title: '완료' },
];

export const Board: React.FC = () => {
  const { tasks, addTask, updateTask, deleteTask, isLoading } = useBoard();
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'All'>('All');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesAssignee = task.assignee.toLowerCase().includes(assigneeFilter.toLowerCase());
      const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
      return matchesAssignee && matchesPriority;
    });
  }, [tasks, assigneeFilter, priorityFilter]);

  const handleCreateTask = () => {
    setEditingTask(undefined);
    setIsModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleModalSubmit = (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
    } else {
      addTask(data);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-7xl mx-auto">
          <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Kanban-Flow</h1>
              <p className="text-gray-500">협업형 업무 관리 칸반 보드</p>
            </div>
            <button
              onClick={handleCreateTask}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium"
            >
              <Plus size={20} />
              새 업무 생성
            </button>
          </header>

          <FilterBar
            assigneeFilter={assigneeFilter}
            setAssigneeFilter={setAssigneeFilter}
            priorityFilter={priorityFilter}
            setPriorityFilter={setPriorityFilter}
          />

          <div className="flex flex-col lg:flex-row gap-6 h-auto lg:h-[600px] overflow-x-auto pb-4">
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

          <ActivityLog />

          <TaskModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSubmit={handleModalSubmit}
            onDelete={deleteTask}
            initialData={editingTask}
          />
        </div>
      </div>
    </DndProvider>
  );
};
