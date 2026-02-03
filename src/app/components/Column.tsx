import React from 'react';
import { useDrop } from 'react-dnd';
import { Task, Status } from '../types';
import { TaskCard } from './TaskCard';
import { useData } from '../context/DataContext';

interface ColumnProps {
  id: Status;
  title: string;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export const Column: React.FC<ColumnProps> = ({ id, title, tasks, onTaskClick }) => {
  const { moveTask } = useData();

  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'TASK',
    drop: (item: { id: string }) => {
      moveTask(item.id, id);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }));

  // Ref callback for drop
  const dropRef = (element: HTMLDivElement) => {
    drop(element);
  };

  return (
    <div
      ref={dropRef}
      className={`
        flex flex-col h-full min-h-[500px] w-80 bg-gray-50 rounded-xl p-4
        transition-colors duration-200 border-2
        ${isOver ? 'border-blue-300 bg-blue-50' : 'border-transparent'}
      `}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-gray-700 text-lg flex items-center gap-2">
          {title}
          <span className="bg-gray-200 text-gray-600 text-sm px-2 py-0.5 rounded-full font-medium">
            {tasks.length}
          </span>
        </h2>
      </div>

      <div className="flex flex-col gap-3 flex-1 overflow-y-auto min-h-0 custom-scrollbar">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onClick={() => onTaskClick(task)} />
        ))}
        {tasks.length === 0 && (
          <div className="flex items-center justify-center h-24 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 text-sm">
            카드 없음
          </div>
        )}
      </div>
    </div>
  );
};
