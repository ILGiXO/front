import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Task, Priority, Status } from '../types';
import { X } from 'lucide-react';
import { useBoard } from '../context/BoardContext';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onDelete?: (id: string) => void;
  initialData?: Task;
}

interface FormData {
  title: string;
  description: string;
  assignee: string;
  priority: Priority;
  status: Status;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  onDelete,
  initialData
}) => {

  const { currentBoard } = useBoard();

  const { register, handleSubmit, reset, formState: { errors } = useForm<FormData>({
    defaultValues: {
      priority: 'Medium',
      status: 'Todo'
    }
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        reset({
          title: initialData.title,
          description: initialData.description,
          assignee: initialData.assignee,
          priority: initialData.priority,
          status: initialData.status,
        });
      } else {
        reset({
          title: '',
          description: '',
          assignee: '',
          priority: 'Medium',
          status: 'Todo',
        });
      }
    }
  }, [isOpen, initialData, reset]);

  if (!isOpen) return null;

  const onFormSubmit = (data: FormData) => {
    onSubmit(data);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">

        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold">
            {initialData ? '업무 수정' : '새 업무 생성'}
          </h2>
          <button onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onFormSubmit)} className="p-6 space-y-4">

          {/* 제목 */}
          <div>
            <label>제목</label>
            <input
              {...register('title', { required: '제목을 입력해주세요' })}
              className="w-full bord
