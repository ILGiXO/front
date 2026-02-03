import React from 'react';
import { useDrag } from 'react-dnd';
import { Task, Priority } from '../types';
import { Calendar, User, Star } from 'lucide-react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useData } from '../context/DataContext';

interface TaskCardProps {
  task: Task;
  onClick: () => void;
}

const priorityColors: Record<Priority, string> = {
  High: 'bg-red-100 text-red-800 border-red-200',
  Medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Low: 'bg-green-100 text-green-800 border-green-200',
};

export const TaskCard: React.FC<TaskCardProps> = ({ task, onClick }) => {
  const { toggleFavorite } = useData();
  
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'TASK',
    item: { id: task.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const dragRef = (element: HTMLDivElement) => {
    drag(element);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(task.id);
  };

  return (
    <div
      ref={dragRef}
      onClick={onClick}
      className={`
        bg-white p-4 rounded-lg shadow-sm border border-gray-200 
        cursor-pointer hover:shadow-md transition-all duration-200 relative
        ${isDragging ? 'opacity-50 scale-95' : 'opacity-100'}
      `}
    >
      <div className="flex justify-between items-start mb-2">
        <span className={`text-xs px-2 py-1 rounded-full border font-medium ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
        <button 
          onClick={handleFavoriteClick}
          className={`hover:scale-110 transition-transform ${task.isFavorite ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-400'}`}
        >
          <Star size={16} fill={task.isFavorite ? "currentColor" : "none"} />
        </button>
      </div>
      
      <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">{task.title}</h3>
      
      <div className="flex items-center justify-between text-gray-500 text-xs mt-3">
        <div className="flex items-center gap-1">
          <User size={14} />
          <span>{task.assignee}</span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar size={14} />
          <span>{format(new Date(task.createdAt), 'MM.dd', { locale: ko })}</span>
        </div>
      </div>
    </div>
  );
};
